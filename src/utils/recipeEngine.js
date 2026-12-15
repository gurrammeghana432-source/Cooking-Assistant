const CATEGORY_RULES = {
  Base: [
    'rice', 'pasta', 'noodle', 'quinoa', 'couscous', 'bread', 'potato', 'tortilla', 'oat',
    'barley', 'lentil', 'chickpea', 'bean', 'polenta', 'cous cous',
  ],
  Aromatics: [
    'onion', 'garlic', 'shallot', 'ginger', 'scallion', 'spring onion', 'leek', 'celery',
    'fennel', 'chili', 'chilli', 'bell pepper',
  ],
  Proteins: [
    'chicken', 'turkey', 'beef', 'pork', 'sausage', 'bacon', 'fish', 'salmon', 'tuna',
    'shrimp', 'prawn', 'egg', 'tofu', 'tempeh', 'seitan', 'paneer', 'yogurt', 'yoghurt',
    'lentil', 'chickpea', 'bean', 'edamame',
  ],
  Liquids: [
    'milk', 'cream', 'broth', 'stock', 'coconut milk', 'tomato sauce', 'passata', 'wine',
    'lemon juice', 'lime juice', 'vinegar', 'soy sauce', 'water',
  ],
  Seasonings: [
    'salt', 'pepper', 'paprika', 'cumin', 'coriander', 'turmeric', 'cinnamon', 'oregano',
    'thyme', 'rosemary', 'basil', 'parsley', 'dill', 'curry', 'chili flakes', 'chilli flakes',
    'mustard', 'honey', 'sugar', 'sesame', 'nutmeg',
  ],
};

const VEGETABLES = [
  'tomato', 'spinach', 'kale', 'mushroom', 'zucchini', 'courgette', 'broccoli', 'carrot',
  'cauliflower', 'cabbage', 'corn', 'peas', 'green bean', 'asparagus', 'eggplant',
  'aubergine', 'cucumber', 'lettuce', 'pumpkin', 'squash', 'avocado', 'sweet potato',
];
const PANTRY_STAPLES = ['olive oil', 'salt', 'black pepper', 'water'];
const ANIMAL_PRODUCTS = [
  'chicken', 'turkey', 'beef', 'pork', 'sausage', 'bacon', 'fish', 'salmon', 'tuna',
  'shrimp', 'prawn', 'egg', 'milk', 'cream', 'butter', 'cheese', 'yogurt', 'yoghurt',
  'paneer', 'honey',
];
const MEAT_PRODUCTS = [
  'chicken', 'turkey', 'beef', 'pork', 'sausage', 'bacon', 'fish', 'salmon', 'tuna', 'shrimp', 'prawn',
];
const PLANT_BASED_ALTERNATIVES = [
  'oat milk', 'almond milk', 'soy milk', 'coconut milk', 'cashew milk',
  'vegan butter', 'vegan cheese', 'vegan yogurt',
];
const KETO_LIMITED_INGREDIENTS = [
  'rice', 'pasta', 'noodle', 'quinoa', 'couscous', 'bread', 'potato', 'oat', 'barley',
  'lentil', 'chickpea', 'bean', 'corn', 'tortilla', 'polenta', 'sugar', 'honey',
];

const cleanIngredient = (ingredient) => String(ingredient ?? '').trim().replace(/\s+/g, ' ');
const matchesProduct = (ingredient, products) => products.some((product) => (
  new RegExp(`(^|[^a-z])${product.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?([^a-z]|$)`, 'i').test(ingredient)
));
const includesAny = (text, words) => matchesProduct(text, words);

export function categorizeIngredients(ingredients) {
  const categories = {
    Base: [],
    Aromatics: [],
    Proteins: [],
    Liquids: [],
    Seasonings: [],
    Vegetables: [],
    Other: [],
  };
  for (const rawIngredient of ingredients.map(cleanIngredient).filter(Boolean)) {
    const normalized = rawIngredient.toLowerCase();
    const matchingCategory = Object.entries(CATEGORY_RULES)
      .find(([, terms]) => includesAny(normalized, terms))?.[0];
    if (matchingCategory === 'Proteins' && includesAny(normalized, ['lentil', 'chickpea', 'bean'])) {
      categories.Base.push(rawIngredient);
    } else if (matchingCategory) {
      categories[matchingCategory].push(rawIngredient);
    } else if (includesAny(normalized, VEGETABLES)) {
      categories.Vegetables.push(rawIngredient);
    } else {
      categories.Other.push(rawIngredient);
    }
  }
  return categories;
}

function dietaryConflict(ingredient, restriction) {
  const normalized = ingredient.toLowerCase();
  if (restriction === 'Vegan') {
    if (includesAny(normalized, PLANT_BASED_ALTERNATIVES)) return false;
    return matchesProduct(normalized, ANIMAL_PRODUCTS);
  }
  if (restriction === 'Vegetarian') return matchesProduct(normalized, MEAT_PRODUCTS) || matchesProduct(normalized, ['gelatin', 'fish sauce']);
  if (restriction === 'Keto') return matchesProduct(normalized, KETO_LIMITED_INGREDIENTS);
  return false;
}

function inferCuisine(ingredients) {
  const text = ingredients.join(' ').toLowerCase();
  if (includesAny(text, ['soy sauce', 'sesame', 'ginger', 'scallion', 'noodle'])) return 'East Asian-inspired';
  if (includesAny(text, ['cumin', 'turmeric', 'curry', 'chickpea', 'lentil'])) return 'South Asian-inspired';
  if (includesAny(text, ['tomato', 'basil', 'pasta', 'olive', 'oregano'])) return 'Mediterranean-inspired';
  if (includesAny(text, ['lime', 'corn', 'tortilla', 'black bean', 'avocado'])) return 'Latin-inspired';
  if (includesAny(text, ['butter', 'cream', 'potato', 'thyme', 'mushroom'])) return 'Rustic European';
  return 'Modern home-style';
}

function titleCase(ingredient) {
  return ingredient.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function buildTitle(categories, ingredients, restriction) {
  const protein = categories.Proteins.find((item) => !includesAny(item.toLowerCase(), ['lentil', 'chickpea', 'bean', 'tofu']));
  const base = categories.Base[0];
  const aromatic = categories.Aromatics.find((item) => !item.toLowerCase().includes('pepper'));
  const vegetable = categories.Vegetables[0];
  const centerpiece = protein || categories.Proteins[0] || base || vegetable || ingredients[0];
  const method = protein ? 'Golden Skillet' : base ? 'Comfort Bowl' : 'Garden Skillet';
  const detail = aromatic ? `${titleCase(aromatic)} & ` : '';
  const primary = titleCase(centerpiece || 'Pantry');
  const suffix = restriction === 'Vegan' ? 'Plant-Powered' : restriction === 'Keto' ? 'Low-Carb' : 'Weeknight';
  return `${detail}${primary} ${method} · ${suffix}`;
}

function formatTime(totalMinutes) {
  return `${totalMinutes} min`;
}

function createInstructions({ categories, ingredients, restriction, maxTime, skillLevel, title }) {
  const time = Number.parseInt(maxTime, 10) || 30;
  const quick = time <= 15;
  const measured = skillLevel !== 'Beginner';
  const produce = [...categories.Aromatics, ...categories.Vegetables].join(', ');
  const protein = categories.Proteins.join(', ');
  const base = categories.Base.join(', ');
  const liquid = categories.Liquids[0] || 'a splash of water or broth';
  const seasoning = categories.Seasonings.join(', ');
  const steps = [];

  steps.push({
    title: 'Set up your station',
    detail: `Gather ${ingredients.join(', ')}. Rinse and dry fresh produce, then cut everything into similarly sized pieces so it cooks evenly. Keep your seasonings and a small cup of water within reach.`,
    technique: 'Mise en place',
    minutes: quick ? 2 : 5,
  });
  if (base) {
    steps.push({
      title: 'Start the base',
      detail: `${base} ${categories.Base.length > 1 ? 'are' : 'is'} the hearty base of this ${title.toLowerCase()}. Cook according to the package directions in a separate pot, or toast briefly in the pan before adding the appropriate amount of water.`,
      technique: 'Gentle simmer',
      minutes: quick ? 4 : 10,
    });
  }
  if (produce) {
    steps.push({
      title: 'Build a fragrant foundation',
      detail: `Warm a wide skillet over medium heat with a little olive oil. Add ${produce}; cook, stirring often, until the aromatics smell sweet and the vegetables begin to soften. Lower the heat if the edges darken too quickly.`,
      technique: 'Sweating & sautéing',
      minutes: quick ? 3 : 6,
    });
  }
  if (protein) {
    const plantProtein = includesAny(protein.toLowerCase(), ['tofu', 'tempeh', 'lentil', 'chickpea', 'bean']);
    steps.push({
      title: plantProtein ? 'Brown the plant protein' : 'Cook the protein through',
      detail: plantProtein
        ? `Add ${protein} in a single layer. Let it sit undisturbed for a minute to develop color, then turn and cook until hot and lightly golden.`
        : `Add ${protein} in an even layer. Sear without moving until golden on the first side, then turn and cook until fully done. Cut into the thickest piece to confirm it is cooked through; poultry should reach 74°C / 165°F.`,
      technique: 'Searing',
      minutes: quick ? 5 : 10,
    });
  } else {
    steps.push({
      title: 'Let the vegetables shine',
      detail: `Stir the pan until the vegetables are tender at the edges but still hold their shape. ${restriction === 'High-Protein' ? 'For a high-protein meal, add a protein-rich pantry option such as beans, lentils, eggs, or tofu if available.' : 'Give firmer vegetables a few extra minutes before adding delicate greens.'}`,
      technique: 'Sautéing',
      minutes: quick ? 4 : 8,
    });
  }
  if (liquid !== 'a splash of water or broth' || categories.Seasonings.length || categories.Base.length) {
    steps.push({
      title: 'Bring everything together',
      detail: `Add ${liquid}${seasoning ? ` and ${seasoning}` : ''}. Stir and scrape up any flavorful browned bits. Fold in ${base || 'your prepared base'}${categories.Base.length ? ' and a splash of the cooking water if needed' : ''}. Simmer gently until glossy and cohesive; loosen with water a spoonful at a time if the pan looks dry.`,
      technique: 'Deglazing & simmering',
      minutes: quick ? 2 : 5,
    });
  }
  steps.push({
    title: 'Taste, finish & serve',
    detail: `Taste and adjust salt, pepper, and acidity. Rest the pan for a minute, then serve warm. Keep the final texture lively: a little liquid makes a silky sauce, while a brief uncovered simmer concentrates flavor.`,
    technique: 'Seasoning to taste',
    minutes: 2,
  });

  if (measured && steps.length < 5) {
    steps.splice(1, 0, {
      title: 'Toast your seasonings',
      detail: `Stir the spices into the warm oil for 20–30 seconds before adding liquid. This blooms their aroma without letting them scorch.`,
      technique: 'Blooming spices',
      minutes: 1,
    });
  }
  const timeBudget = Number.parseInt(maxTime, 10) || 30;
  const totalStepMinutes = steps.reduce((totalMinutes, step) => totalMinutes + step.minutes, 0);
  if (totalStepMinutes > timeBudget) {
    const remainingMinutes = timeBudget - steps.length;
    const totalWeight = steps.reduce((totalWeightValue, step) => totalWeightValue + step.minutes, 0);
    const allocations = steps.map((step) => 1 + Math.floor((remainingMinutes * step.minutes) / totalWeight));
    let spareMinutes = timeBudget - allocations.reduce((totalMinutes, minutes) => totalMinutes + minutes, 0);
    for (let i = 0; spareMinutes > 0; i = (i + 1) % allocations.length) {
      allocations[i] += 1;
      spareMinutes -= 1;
    }
    steps.forEach((step, index) => {
      step.minutes = allocations[index];
    });
  }
  return steps.map((step, index) => ({ number: index + 1, ...step }));
}

export function generateRecipe({
  selectedIngredients = [],
  dietaryRestriction = 'None',
  maxTime = '30m',
  skillLevel = 'Beginner',
} = {}) {
  const cleanedIngredients = [...new Set(selectedIngredients.map(cleanIngredient).filter(Boolean))];
  if (!cleanedIngredients.length) {
    throw new Error('Add at least one ingredient before generating a recipe.');
  }

  const excludedIngredients = cleanedIngredients.filter((item) => dietaryConflict(item, dietaryRestriction));
  const matchedIngredients = cleanedIngredients.filter((item) => !excludedIngredients.includes(item));
  if (!matchedIngredients.length) {
    throw new Error(`Those ingredients do not fit a ${dietaryRestriction} recipe. Add an ingredient that matches your preference.`);
  }
  const usableIngredients = matchedIngredients;
  const categories = categorizeIngredients(usableIngredients);
  const title = buildTitle(categories, usableIngredients, dietaryRestriction);
  const timeLimit = Number.parseInt(maxTime, 10) || 30;
  const prep = Math.max(3, Math.min(9, Math.ceil(usableIngredients.length * 0.9), timeLimit - 4));
  const cook = Math.max(3, Math.min(timeLimit - prep, Math.ceil(usableIngredients.length * 1.2 + 3)));
  const total = prep + cook;
  const estimatedCalories = Math.max(240, Math.min(720, Math.round(310 + usableIngredients.length * 34 + categories.Proteins.length * 48)));
  const dietaryLabel = dietaryRestriction === 'None' ? 'Flexible' : dietaryRestriction;
  const ingredientAmounts = usableIngredients.map((ingredient) => {
    const normalized = ingredient.toLowerCase();
    if (categories.Proteins.includes(ingredient)) {
      return { ingredient, amount: matchesProduct(normalized, ['egg']) ? '2 large' : '200 g / 7 oz' };
    }
    if (categories.Base.includes(ingredient)) return { ingredient, amount: '120 g / about ⅔ cup' };
    if (categories.Seasonings.includes(ingredient)) return { ingredient, amount: '1–2 tsp, to taste' };
    if (categories.Liquids.includes(ingredient)) return { ingredient, amount: '½ cup / 120 ml' };
    if (categories.Aromatics.includes(ingredient)) {
      return { ingredient, amount: matchesProduct(normalized, ['garlic']) ? '2 cloves' : '1 small' };
    }
    if (matchesProduct(normalized, ['oil', 'butter'])) return { ingredient, amount: '1 tbsp' };
    if (matchesProduct(normalized, ['cheese', 'parmesan'])) return { ingredient, amount: '¼ cup grated' };
    return { ingredient, amount: '1 cup chopped' };
  });

  return {
    recipeTitle: title,
    tagline: `A thoughtful, no-fuss skillet supper made from what you already have.`,
    cuisineType: inferCuisine(usableIngredients),
    prepTime: formatTime(prep),
    cookTime: formatTime(cook),
    totalTime: formatTime(total),
    caloriesEstimate: estimatedCalories,
    servings: 2,
    dietaryFit: dietaryLabel,
    difficulty: skillLevel,
    matchedIngredients,
    ingredientAmounts,
    excludedIngredients,
    assumedPantryStaples: PANTRY_STAPLES,
    ingredientCategories: categories,
    stepByStepInstructions: createInstructions({
      categories,
      ingredients: usableIngredients,
      restriction: dietaryRestriction,
      maxTime: total,
      skillLevel,
      title,
    }),
    chefTips: [
      'Preheat the pan before adding food; a steady medium heat gives you color without scorching.',
      'If the pan gets crowded, cook in batches so ingredients brown instead of steam.',
      excludedIngredients.length
        ? `${excludedIngredients.join(', ')} were left out to respect your ${dietaryRestriction.toLowerCase()} preference.`
        : dietaryRestriction === 'High-Protein' && !categories.Proteins.length
          ? 'For a higher-protein plate, add eggs, tofu, beans, lentils, or another protein you have on hand.'
          : 'No exact match for a spice? Use a smaller pinch of something warm and aromatic, then taste before adding more.',
    ],
  };
}

let localGeneratorPromise;

export async function generateLocalAIInsight({ ingredients, dietaryRestriction, maxTime, onStatus } = {}) {
  onStatus?.('loading');
  try {
    if (!localGeneratorPromise) {
      localGeneratorPromise = import('@xenova/transformers')
        .then(async ({ pipeline, env }) => {
          env.allowLocalModels = false;
          env.useBrowserCache = true;
          const progress_callback = (progress) => {
            if (progress?.status === 'progress') onStatus?.('loading');
          };
          if (globalThis.navigator?.gpu) {
            try {
              return await pipeline('text2text-generation', 'Xenova/flan-t5-small', {
                device: 'webgpu',
                progress_callback,
              });
            } catch (error) {
              console.warn('WebGPU could not initialize the local model; retrying with WASM.', error);
            }
          }
          return pipeline('text2text-generation', 'Xenova/flan-t5-small', { progress_callback });
        })
        .catch((error) => {
          localGeneratorPromise = undefined;
          throw error;
        });
    }
    const generator = await localGeneratorPromise;
    const prompt = `Write one short, appetizing recipe tagline under 18 words. Ingredients: ${ingredients.join(', ')}. Diet: ${dietaryRestriction}. Time: ${maxTime}.`;
    const result = await generator(prompt, { max_new_tokens: 40, temperature: 0.75 });
    const insight = result?.[0]?.generated_text?.trim();
    if (!insight) throw new Error('The local model did not return a usable tagline.');
    onStatus?.('ready');
    return insight.replace(/^["']|["']$/g, '');
  } catch (error) {
    onStatus?.('unavailable');
    console.warn('Local recipe model unavailable; keeping the deterministic recipe.', error);
    return null;
  }
}
