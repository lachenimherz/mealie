import { mount } from "@vue/test-utils";
import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import RecipeIngredientListItem from "./RecipeIngredientListItem.vue";
import type { RecipeIngredient } from "~/lib/api/types/household";

vi.mock("~/composables/recipes", () => ({
  useIngredientTextParser: () => ({
    useParsedIngredientText: (ingredient: RecipeIngredient) => ({
      quantity: ingredient.quantity ? String(ingredient.quantity) : "",
      unit: ingredient.unit?.name ?? "",
      name: ingredient.food?.name ?? "",
      note: ingredient.note ?? "",
      recipeLink: ingredient.food?.id === "recipe-food"
        ? "[Pizza dough](/recipes/pizza-dough)"
        : "",
    }),
  }),
}));

const ingredient: RecipeIngredient = {
  quantity: 3,
  food: { id: "food-1", name: "apple" },
  note: "sour",
};

function mountIngredient(
  value: RecipeIngredient,
  showNotes?: boolean,
) {
  return mount(RecipeIngredientListItem, {
    props: {
      ingredient: value,
      ...(showNotes === undefined ? {} : { showNotes }),
    },
    global: {
      stubs: {
        SafeMarkdown: {
          props: ["source"],
          template: "<span>{{ source }}</span>",
        },
        RecipeIngredientSubstitutions: true,
      },
    },
  });
}

describe("RecipeIngredientListItem", () => {
  beforeEach(() => {
    vi.stubGlobal("useRoute", () => ({ params: {} }));
    vi.stubGlobal("useMealieAuth", () => ({ user: ref(null) }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("shows ingredient notes by default", () => {
    const wrapper = mountIngredient(ingredient);

    expect(wrapper.text()).toContain("apple");
    expect(wrapper.text()).toContain("sour");

    wrapper.unmount();
  });

  test("shows ingredient notes when enabled", () => {
    const wrapper = mountIngredient(ingredient, true);

    expect(wrapper.text()).toContain("sour");

    wrapper.unmount();
  });

  test("hides ingredient notes when disabled", () => {
    const wrapper = mountIngredient(ingredient, false);

    expect(wrapper.text()).toContain("apple");
    expect(wrapper.text()).toContain("3");
    expect(wrapper.text()).not.toContain("sour");

    wrapper.unmount();
  });

  test("keeps note-only ingredients visible", () => {
    const wrapper = mountIngredient(
      { quantity: 0, note: "Bring shopping bags" },
      false,
    );

    expect(wrapper.text()).toContain("Bring shopping bags");

    wrapper.unmount();
  });

  test("updates note visibility when showNotes changes", async () => {
    const wrapper = mountIngredient(ingredient, true);

    expect(wrapper.text()).toContain("sour");

    await wrapper.setProps({ showNotes: false });

    expect(wrapper.text()).not.toContain("sour");

    await wrapper.setProps({ showNotes: true });

    expect(wrapper.text()).toContain("sour");

    wrapper.unmount();
  });

  test("shows notes for linked recipes when enabled", () => {
    const wrapper = mountIngredient(
      {
        quantity: 1,
        food: { id: "recipe-food", name: "Pizza dough" },
        note: "Prepare fresh",
      },
      true,
    );

    expect(wrapper.text()).toContain(
      "[Pizza dough](/recipes/pizza-dough)",
    );
    expect(wrapper.text()).toContain("Prepare fresh");

    wrapper.unmount();
  });

  test("hides notes for linked recipes when disabled", () => {
    const wrapper = mountIngredient(
      {
        quantity: 1,
        food: { id: "recipe-food", name: "Pizza dough" },
        note: "Prepare fresh",
      },
      false,
    );

    expect(wrapper.text()).toContain(
      "[Pizza dough](/recipes/pizza-dough)",
    );
    expect(wrapper.text()).not.toContain("Prepare fresh");

    wrapper.unmount();
  });
});
