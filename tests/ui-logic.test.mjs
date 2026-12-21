import { test } from "node:test";
import assert from "node:assert/strict";
import {
  makeProject,
  applyBlockEffect,
  applyButtonEffect,
  BLOCK_EFFECTS,
  BUTTON_EFFECTS,
} from "../src/design.js";
import {
  TOPICS,
  filterTemplates,
  classifySavedItem,
  SITE_EFFECTS,
  COMPONENT_EFFECTS,
} from "../src/catalog.js";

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

  // Non-button element must not receive button effect
  const ignored = applyButtonEffect(p, hero.id, title.id, "ripple", 1.0);
  assert.equal(
    ignored.blocks[0].elements.find((e) => e.id === title.id).btnEffect,
    undefined,
  );

  // Locked block must stay untouched
  p.blocks[0].locked = true;
  const lockedAttempt = applyButtonEffect(p, hero.id, btn.id, "glow-border", 1);
  assert.equal(
    lockedAttempt.blocks[0].elements.find((e) => e.id === btn.id).btnEffect,
    undefined,
  );
});

test("classifySavedItem preserves legacy fav-* & part items and classifies new saved types", () => {
  assert.equal(classifySavedItem({ id: "fav-0", kind: "saved" }), "website");
  assert.equal(classifySavedItem({ id: "frame-1", kind: "saved" }), "frame");
  assert.equal(classifySavedItem({ id: "fx-zoom", kind: "saved" }), "effect");
  assert.equal(
    classifySavedItem({ id: "comp-arrow-slide", kind: "saved" }),
    "component",
  );
  assert.equal(classifySavedItem({ id: "abc", kind: "part" }), "part");
  assert.equal(classifySavedItem({ id: "p1", kind: "project" }), null);
});

test("All supported effects in catalog map to real engine effects in design.js", () => {
  for (const fx of SITE_EFFECTS) {
    if (fx.supported) {
      assert.ok(
        BLOCK_EFFECTS.includes(fx.id),
        `Supported site effect ${fx.id} missing from BLOCK_EFFECTS`,
      );
    } else {
      assert.ok(fx.previewNote, `Preview-only effect ${fx.id} must have previewNote`);
    }
  }
  for (const comp of COMPONENT_EFFECTS) {
    if (comp.supported) {
      assert.ok(
        BUTTON_EFFECTS.includes(comp.id),
        `Supported button effect ${comp.id} missing from BUTTON_EFFECTS`,
      );
    } else {
      assert.ok(comp.previewNote, `Preview-only component ${comp.id} must have previewNote`);
    }
  }
});
