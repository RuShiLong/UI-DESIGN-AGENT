import { test } from "node:test";
import assert from "node:assert/strict";
import {
  templates,
  STYLE_PRESETS,
  makeProject,
  makeWireframeProject,
  applySkin,
  applyBlockEffect,
  applyButtonEffect,
  applyElementEffect,
  BUTTON_EFFECTS,
  TEXT_LINK_EFFECTS,
  suggest,
} from "../src/design.js";
import {
  TOPICS,
  filterTemplates,
  WIREFRAME_BLUEPRINTS,
  filterWireframes,
  classifySavedItem,
  COMPONENT_CATEGORIES,
  COMPONENT_EFFECTS,
} from "../src/catalog.js";
import { generateEffectSnippet } from "../src/effectSnippets.js";

test("Clean-slate catalog keeps 13 approved topics with zero built-in templates or wireframes", () => {
  assert.equal(TOPICS.length, 13);
  assert.equal(templates.length, 0);
  assert.equal(WIREFRAME_BLUEPRINTS.length, 0);
  assert.equal(filterTemplates().length, 0);
  assert.equal(filterWireframes().length, 0);
});

test("filterTemplates and filterWireframes support user-supplied HTML and Forma-block items", () => {
  const userTemplates = [
    {
      id: "tpl-html-1",
      name: "Studio Ánh Sáng",
      topicId: "business",
      format: "html",
      html: "<section><h1>Studio</h1></section>",
      styleTag: "Tối giản",
      colorTone: "Nền tối",
      layoutTag: "Căn trái",
    },
    {
      id: "tpl-blk-1",
      name: "Tai nghe Pulse Pro",
      topicId: "product",
      format: "blocks",
      blocks: makeProject(null, "Pulse Pro", false).blocks,
      styleTag: "Sản phẩm nổi bật",
      colorTone: "Tông ấm",
      layoutTag: "Sản phẩm 2 cột",
    },
  ];
  assert.equal(filterTemplates({ sourceList: userTemplates }).length, 2);
  const biz = filterTemplates({
    sourceList: userTemplates,
    topicId: "business",
  });
  assert.equal(biz.length, 1);
  assert.equal(biz[0].format, "html");
  assert.equal(suggest("tai nghe pulse", userTemplates), 1);

  const userWfs = [
    {
      id: "wf-saas-1",
      name: "Khung SaaS Của Tôi",
      topicId: "saas",
      format: "blocks",
      blocks: makeProject(null, "SaaS", true).blocks,
      tags: ["Dashboard", "Bảng giá"],
    },
  ];
  const saasWf = filterWireframes({ sourceList: userWfs, topicId: "saas" });
  assert.equal(saasWf.length, 1);
  assert.equal(saasWf[0].blockCount, 3);
  const proj = makeWireframeProject(saasWf[0], "Quản lý kho");
  assert.equal(proj.frame, true);
  assert.equal(proj.blocks.length, 3);
});

test("makeProject works cleanly from null source with no default sample images", () => {
  const p = makeProject(null, "Studio kiến trúc xanh", true);
  assert.equal(p.frame, true);
  assert.equal(p.blocks.length, 3);
  assert.equal(p.blocks[0].photo, null);
  assert.ok(p.name.includes("Studio kiến trúc xanh"));

  p.blocks[0].locked = true;
  const lockedBefore = structuredClone(p.blocks[0]);
  const styled = applySkin(p, STYLE_PRESETS[1]);
  assert.equal(styled.frame, false);
  assert.deepEqual(styled.blocks[0], lockedBefore);
  assert.equal(styled.blocks[1].style.font, STYLE_PRESETS[1].font);
});

test("applyBlockEffect preserves locked blocks, text, coordinates and only updates unlocked targets", () => {
  const p = makeProject(null, "Tai nghe Pulse", false);
  p.blocks[0].locked = true;
  const beforeLocked = structuredClone(p.blocks[0]);
  const beforeUnlockedElements = structuredClone(p.blocks[1].elements);

  const next = applyBlockEffect(
    p,
    [p.blocks[0].id, p.blocks[1].id],
    "image-reveal",
    1.4,
    1.3,
  );
  assert.deepEqual(next.blocks[0], beforeLocked);
  assert.equal(next.blocks[1].style.effect, "image-reveal");
  assert.equal(next.blocks[1].style.effectSpeed, 1.4);
  assert.equal(next.blocks[1].style.effectIntensity, 1.3);
  assert.deepEqual(next.blocks[1].elements, beforeUnlockedElements);
});

test("applyButtonEffect preserves text, url, layout and respects locked blocks", () => {
  const p = makeProject(null, "Du lịch Alps", false);
  const hero = p.blocks[0];
  const btn = hero.elements.find((e) => e.type === "button");
  const title = hero.elements.find((e) => e.type === "title");
  assert.ok(btn && title);

  const updated = applyButtonEffect(p, hero.id, btn.id, "arrow-slide", 1.2);
  const updatedBtn = updated.blocks[0].elements.find((e) => e.id === btn.id);
  assert.equal(updatedBtn.btnEffect, "arrow-slide");
  assert.equal(updatedBtn.btnEffectSpeed, 1.2);
  assert.equal(updatedBtn.text, btn.text);
  assert.equal(updatedBtn.url, btn.url);
  assert.equal(updatedBtn.x, btn.x);
  assert.equal(updatedBtn.y, btn.y);

  const ignored = applyButtonEffect(p, hero.id, title.id, "ripple", 1.0);
  assert.equal(
    ignored.blocks[0].elements.find((e) => e.id === title.id).btnEffect,
    undefined,
  );

  p.blocks[0].locked = true;
  const lockedAttempt = applyButtonEffect(p, hero.id, btn.id, "glow-border", 1);
  assert.equal(
    lockedAttempt.blocks[0].elements.find((e) => e.id === btn.id).btnEffect,
    undefined,
  );
});

test("applyElementEffect updates link/title/text, ignores button and respects locked blocks", () => {
  const p = makeProject(null, "Du lịch Alps", false);
  const hero = p.blocks[0];
  const link = hero.elements.find((e) => e.type === "link");
  const btn = hero.elements.find((e) => e.type === "button");
  assert.ok(link && btn);

  const updated = applyElementEffect(p, hero.id, link.id, "underline-slide", 1.3);
  const updatedLink = updated.blocks[0].elements.find((e) => e.id === link.id);
  assert.equal(updatedLink.elEffect, "underline-slide");
  assert.equal(updatedLink.elEffectSpeed, 1.3);
  assert.equal(updatedLink.text, link.text);

  const ignoredBtn = applyElementEffect(p, hero.id, btn.id, "text-highlight", 1);
  assert.equal(
    ignoredBtn.blocks[0].elements.find((e) => e.id === btn.id).elEffect,
    undefined,
  );

  p.blocks[0].locked = true;
  const lockedAttempt = applyElementEffect(p, hero.id, link.id, "link-shift", 1);
  assert.equal(
    lockedAttempt.blocks[0].elements.find((e) => e.id === link.id).elEffect,
    undefined,
  );
});

test("classifySavedItem classifies saved/part items and excludes projects, templates and wireframes", () => {
  assert.equal(classifySavedItem({ id: "fav-tpl-1", kind: "saved" }), "website");
  assert.equal(classifySavedItem({ id: "frame-tpl-1", kind: "saved" }), "frame");
  assert.equal(classifySavedItem({ id: "wf-saas", kind: "saved" }), "frame");
  assert.equal(classifySavedItem({ id: "fx-zoom", kind: "saved" }), "effect");
  assert.equal(
    classifySavedItem({ id: "comp-arrow-slide", kind: "saved" }),
    "component",
  );
  assert.equal(classifySavedItem({ id: "abc", kind: "part" }), "part");
  assert.equal(classifySavedItem({ id: "p1", kind: "project" }), null);
  assert.equal(classifySavedItem({ id: "tpl-1", kind: "template" }), null);
  assert.equal(classifySavedItem({ id: "wf-1", kind: "wireframe" }), null);
});

test("Website Effects defines 16 categories with real items, valid engine mappings and reduced-motion snippets", () => {
  assert.equal(COMPONENT_CATEGORIES.length, 16);
  for (const cat of COMPONENT_CATEGORIES) {
    const inCat = COMPONENT_EFFECTS.filter((c) => c.category === cat.id);
    assert.ok(
      inCat.length >= 2,
      `Category ${cat.id} should have at least 2 effects, got ${inCat.length}`,
    );
  }
  for (const comp of COMPONENT_EFFECTS) {
    if (comp.supported) {
      if (comp.applyMode === "button") {
        assert.ok(
          BUTTON_EFFECTS.includes(comp.id),
          `Supported button effect ${comp.id} missing from BUTTON_EFFECTS`,
        );
      } else if (comp.applyMode === "element") {
        assert.ok(
          TEXT_LINK_EFFECTS.includes(comp.id),
          `Supported element effect ${comp.id} missing from TEXT_LINK_EFFECTS`,
        );
      } else {
        assert.fail(
          `Unexpected applyMode for supported ${comp.id}: ${comp.applyMode}`,
        );
      }
    } else {
      assert.ok(
        comp.previewNote,
        `Snippet-only component ${comp.id} must have previewNote`,
      );
    }
    const code = generateEffectSnippet(comp, { speed: 1.2 });
    assert.ok(
      code.includes("prefers-reduced-motion"),
      `Snippet for ${comp.id} missing reduced-motion guard`,
    );
  }

  // Verify tri-state Day/Dusk/Night mood toggle is classified under "selection" with full JS keyboard snippet
  const triMood = COMPONENT_EFFECTS.find((c) => c.id === "theme-mood-tri-switch");
  assert.ok(triMood, "Missing theme-mood-tri-switch in COMPONENT_EFFECTS");
  assert.equal(triMood.category, "selection");
  const triCode = generateEffectSnippet(triMood, { speed: 1 });
  assert.ok(
    triCode.includes("ArrowRight") && triCode.includes('data-mood="dusk"'),
    "Tri-state mood snippet must include keyboard navigation and dusk mood styling",
  );
});
