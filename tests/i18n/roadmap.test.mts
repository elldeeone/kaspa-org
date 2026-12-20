import assert from "node:assert/strict";
import test from "node:test";
import { releases, sources, topics } from "../../src/app/next/roadmap.ts";
import { supportedLocaleCodes } from "../../src/i18n/locale-registry.ts";
import { getRouteMessages } from "../../src/i18n/messages.ts";

// Adapted from Chad Ballantyne's #58 for the localized, topic-based page.
test("NEXT entries have stable IDs, sourced milestones and newest-first dates", () => {
  const ids = new Set<string>();
  function register(id: string) {
    assert.match(id, /^[a-z][a-zA-Z0-9]*$/u);
    assert(!ids.has(id), id);
    ids.add(id);
  }
  for (const source of Object.values(sources)) {
    assert.equal(new URL(source.href).protocol, "https:");
  }
  for (const topic of topics) {
    register(topic.id);
    if ("target" in topic)
      assert.equal(sources[topic.target.source].kind, "announcement");
    for (const group of topic.groups) {
      for (const item of group.items) {
        register(item.id);
        assert(item.sources.length);
      }
    }
    assert(topic.updates.length);
    let lastDate: string | undefined;
    for (const update of topic.updates) {
      register(update.id);
      assert(sources[update.source]);
      assert.equal(
        new Date(update.date).toISOString().slice(0, 10),
        update.date,
      );
      assert(!lastDate || lastDate >= update.date, update.id);
      lastDate = update.date;
    }
  }
  for (const item of releases) register(item.id);
});

test("NEXT history and source labels are provided by every locale", () => {
  for (const locale of supportedLocaleCodes) {
    const { updates, sourceLabels } = getRouteMessages(locale, "next");
    assert(updates.latest.trim() && updates.earlier.trim());
    for (const topic of topics) {
      for (const { id } of topic.updates)
        assert(updates[id].trim(), `${locale} ${id}`);
    }
    for (const source of Object.values(sources)) {
      if ("label" in source)
        assert(sourceLabels[source.label].trim(), `${locale} ${source.label}`);
    }
  }
});
