import { describe, test, expect, beforeEach, afterEach } from "vitest";
import { effectScope, nextTick } from "vue";
import { useShoppingListPreferences } from "./preferences";

const storageKey = "shopping-list-preferences";

describe("useShoppingListPreferences", () => {
  let scope: ReturnType<typeof effectScope>;

  beforeEach(() => {
    localStorage.removeItem(storageKey);
    scope = effectScope();
  });

  afterEach(() => {
    scope.stop();
    localStorage.removeItem(storageKey);
  });

  test("shows notes by default", () => {
    const preferences = scope.run(
      () => useShoppingListPreferences(),
    )!;

    expect(preferences.value.showNotes).toBe(true);
    expect(preferences.value.viewAllLists).toBe(false);
  });

  test("persists note visibility in local storage", async () => {
    const preferences = scope.run(
      () => useShoppingListPreferences(),
    )!;

    preferences.value.showNotes = false;

    await nextTick();

    expect(JSON.parse(localStorage.getItem(storageKey)!)).toEqual({
      viewAllLists: false,
      showNotes: false,
    });
  });

  test("restores saved note visibility", () => {
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        viewAllLists: false,
        showNotes: false,
      }),
    );

    const preferences = scope.run(
      () => useShoppingListPreferences(),
    )!;

    expect(preferences.value.showNotes).toBe(false);
  });

  test("merges defaults without losing existing preferences", () => {
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        viewAllLists: true,
      }),
    );

    const preferences = scope.run(
      () => useShoppingListPreferences(),
    )!;

    expect(preferences.value.viewAllLists).toBe(true);
    expect(preferences.value.showNotes).toBe(true);
  });
});
