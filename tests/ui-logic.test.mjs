import { test } from "node:test";
import assert from "node:assert/strict";
import {
  makeProject,
  makeWireframeProject,
  applySkin,
  applyBlockEffect,
  applyButtonEffect,
  applyElementEffect,
  BUTTON_EFFECTS,
  TEXT_LINK_EFFECTS,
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

test("Catalog defines exactly 13 approved topics and never fabricates templates for empty topics", () => {
  assert.equal(TOPICS.length, 13);
  const all = filterTemplates();
  assert.equal(all.length, 12);
  const saas = filterTemplates({ topicId: "saas" });
  assert.equal(saas.length, 0);
  const products = filterTemplates({ topicId: "product", color: "Tông ấm" });
  assert.equal(products.length, 1);
  assert.equal(products[0].name, "Pulse");
});

test("applyBlockEffect preserves locked blocks, text, coordinates and only updates unlocked targets", () => {
  const p = makeProject(1, "Tai nghe Pulse", false);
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
  const p = makeProject(0, "Du lịch Alps", false);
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
  const p = makeProject(0, "Du lịch Alps", false);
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

test("classifySavedItem preserves legacy fav-*, fx-* & part items and classifies saved types", () => {
  assert.equal(classifySavedItem({ id: "fav-0", kind: "saved" }), "website");
  assert.equal(classifySavedItem({ id: "frame-1", kind: "saved" }), "frame");
  assert.equal(classifySavedItem({ id: "wf-saas", kind: "saved" }), "frame");
  assert.equal(classifySavedItem({ id: "fx-zoom", kind: "saved" }), "effect");
  assert.equal(
    classifySavedItem({ id: "comp-arrow-slide", kind: "saved" }),
    "component",
  );
  assert.equal(classifySavedItem({ id: "abc", kind: "part" }), "part");
  assert.equal(classifySavedItem({ id: "p1", kind: "project" }), null);
});

test("WIREFRAME_BLUEPRINTS covers all 13 approved topics and builds valid editable wireframe projects", () => {
  assert.equal(WIREFRAME_BLUEPRINTS.length, 13);
  const coveredTopics = new Set(WIREFRAME_BLUEPRINTS.map((w) => w.topicId));
  for (const tp of TOPICS) {
    assert.ok(coveredTopics.has(tp.id), `Missing wireframe blueprint for topic ${tp.id}`);
  }
  const saasList = filterWireframes({ topicId: "saas" });
  assert.equal(saasList.length, 1);
  assert.equal(saasList[0].id, "wf-saas");

  const proj = makeWireframeProject(saasList[0], "Bảng điều khiển quản lý đơn hàng");
  assert.equal(proj.frame, true);
  assert.equal(proj.blueprintId, "wf-saas");
  assert.equal(proj.blocks.length, 4);
  assert.ok(proj.name.includes("Bảng điều khiển"));

  // Locked block remains untouched when applying style skin to wireframe project
  proj.blocks[0].locked = true;
  const lockedBefore = structuredClone(proj.blocks[0]);
  const styled = applySkin(proj, 1);
  assert.equal(styled.frame, false);
  assert.deepEqual(styled.blocks[0], lockedBefore);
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
        assert.fail(`Unexpected applyMode for supported ${comp.id}: ${comp.applyMode}`);
      }
    } else {
      assert.ok(
        comp.previewNote,
        `Snippet-only component ${comp.id} must have previewNote`,
      );
    }
    const code = generateEffectSnippet(comp, { speed: 1.2 });
    assert.ok(code.includes("prefers-reduced-motion"), `Snippet for ${comp.id} missing reduced-motion guard`);
  }
});
