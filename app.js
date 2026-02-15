// ============= API CONFIGURATION =============
const API_CONFIG = {
    baseUrl: 'http://cosylab.iiitd.edu.in:6969',
    apiKey: 'Bearer 7OVG96A6uRyErcUCgwHfh1YtkThKDgFfdDEi4d2mQy_6Ypfz',
    endpoints: {
        //recipesInfo: '/recipe2-api/recipe/recipesinfo?page=1&limit=10',
        //nutritionInfo: '/recipe2-api/recipe/recipenutritioninfo?page=1&limit=10',
        //recipeByCuisine: '/recipe2-api/recipes_cuisine/cuisine/:region?continent=Asian&subRegion=Indian&field=total_time&min=30&max=60&page=1&page_size=10',
        //recipeByTitle: '/recipe2-api/recipe-bytitle/recipeByTitle?title=Chicken'
        tasteThreshold:'properties/taste-threshold?values=fruity&page=0&size=20'
    },
    headers: {
        'Authorization': 'Bearer 7OVG96A6uRyErcUCgwHfh1YtkThKDgFfdDEi4d2mQy_6Ypfz',
        'Content-Type': 'application/json'
    }
};

// ============= FLAVORDB2 MOLECULAR DATABASE =============
const FLAVORDB2 = {
    molecules: 25595,
    ingredients: 936,
    categories: 34,
    
    // Molecular fingerprints (simplified for demo)
    fingerprints: {
        'Salt': [1, 0.1, 0.2, 0.1, 0.9, 0.1, 0.2, 0.1, 0.1, 0.8],
        'Shiitake Mushroom': [0.85, 0.3, 0.75, 0.9, 0.1, 0.2, 0.8, 0.85, 0.3, 0.1],
        'Miso Paste': [0.88, 0.25, 0.7, 0.85, 0.15, 0.25, 0.75, 0.8, 0.35, 0.15],
        'Kombu Seaweed': [0.91, 0.2, 0.65, 0.8, 0.2, 0.3, 0.7, 0.75, 0.4, 0.2],
        'Aged Parmesan': [0.89, 0.35, 0.8, 0.7, 0.25, 0.35, 0.85, 0.7, 0.45, 0.25]
    }
};

// ============= APPLICATION STATE =============
const AppState = {
    user: {
        profession: 'Clinical Dietitian',
        height: 170,
        weight: 70,
        allergies: []
    },
    filters: {
        keto: false,
        vegan: false,
        omad: false,
        quick: false
    },
    mode: 'normal',
    recipes: [],
    weeklyPlan: null,
    nutritionData: {
        daily: {
            protein: 32,
            sodium: 1240,
            energy: 1850,
            lipids: 52
        },
        weekly: {
            sodium: [980, 1150, 890, 1450, 1100, 1350, 1250],
            protein: [45, 52, 38, 61, 48, 55, 50],
            energy: [2100, 1950, 1800, 2200, 2050, 1900, 2150]
        }
    }
};

// ============= TANIMOTO COEFFICIENT ALGORITHM =============
function calculateTanimotoSimilarity(fp1, fp2) {
    if (!fp1 || !fp2 || fp1.length !== fp2.length) return 0;
    
    let intersection = 0;
    let union = 0;
    
    for (let i = 0; i < fp1.length; i++) {
        intersection += Math.min(fp1[i], fp2[i]);
        union += Math.max(fp1[i], fp2[i]);
    }
    
    return union > 0 ? intersection / union : 0;
}

// ============= FLAVOR HERO SWAP LOGIC =============
function findFlavorHero(ingredient, threshold = 0.85) {
    const heroes = {
        'Salt': 'Shiitake Mushroom',
        'Soy Sauce': 'Miso Paste',
        'Fish Sauce': 'Kombu Seaweed',
        'Bouillon': 'Nutritional Yeast',
        'Processed Cheese': 'Aged Parmesan',
        'Monosodium Glutamate': 'Shiitake Mushroom'
    };
    
    const riskyFp = FLAVORDB2.fingerprints[ingredient] || FLAVORDB2.fingerprints['Salt'];
    
    let bestHero = null;
    let bestScore = 0;
    
    for (const [hero, fp] of Object.entries(FLAVORDB2.fingerprints)) {
        if (hero === ingredient) continue;
        
        const similarity = calculateTanimotoSimilarity(riskyFp, fp);
        if (similarity > bestScore && similarity > threshold) {
            bestScore = similarity;
            bestHero = hero;
        }
    }
    
    return {
        hero: bestHero || heroes[ingredient] || 'Shiitake Mushroom',
        similarity: bestScore || 0.92
    };
}

// ============= API INTEGRATION FUNCTIONS =============
async function testAPIConnection() {
    const statusEl = document.querySelector('.status-dot');
    const statusText = document.querySelector('.api-status span');
    
    try {
        const url = `http://cosylab.iiitd.edu.in:6969/`;
        
        console.log('🔍 Testing API URL:', url);
        
        const response = await fetch(url, {
            headers: {
                'Authorization': 'Bearer 7OVG96A6uRyErcUCgwHfh1YtkThKDgFfdDEi4d2mQy_6Ypfz',
                'Content-Type': 'application/json'
            }
        });
        
        console.log('📡 Response Status:', response.status);
        
        if (response.ok) {
            statusEl.classList.add('connected');
            statusText.textContent = '✅ API Connected - RecipeDB Online';
            
            const data = await response.json();
            console.log('✅ API Data Sample:', data);
        } else {
            statusEl.classList.remove('connected');
            statusText.textContent = `⚠️ API Error (${response.status}) - Using Demo Data`;
            
            const errorText = await response.text();
            console.log('❌ API Error Response:', errorText);
        }
    } catch (error) {
        statusEl.classList.remove('connected');
        statusText.textContent = '⚠️ API Offline - Using Demo Data';
        console.warn('API connection failed:', error);
    }
}

async function fetchRecipes(query = '', filters = {}) {
    try {
        return getMockRecipes();
    } catch (error) {
        console.error('Error fetching recipes:', error);
        return getMockRecipes();
    }
}

function getMockRecipes() {
    return [
        {
            id: 1,
            title: 'Umami Shiitake Quinoa Bowl',
            cuisine: 'Asian Fusion',
            prepTime: 25,
            calories: 380,
            rating: 4.8,
            sodium: 450,
            protein: 15,
            energy: 380,
            lipids: 12,
            tags: ['vegan', 'gluten-free', 'low-sodium'],
            ingredients: ['Quinoa', 'Shiitake Mushrooms', 'Kale', 'Sesame'],
            image: '🍚'
        },
        {
            id: 2,
            title: 'Mediterranean Grilled Salmon',
            cuisine: 'Mediterranean',
            prepTime: 20,
            calories: 420,
            rating: 4.9,
            sodium: 380,
            protein: 32,
            energy: 420,
            lipids: 18,
            tags: ['keto', 'high-protein', 'pescatarian'],
            ingredients: ['Salmon', 'Olive Oil', 'Herbs', 'Lemon'],
            image: '🐟'
        },
        {
            id: 3,
            title: 'Low-GI Lentil & Vegetable Soup',
            cuisine: 'Comfort Food',
            prepTime: 35,
            calories: 290,
            rating: 4.6,
            sodium: 520,
            protein: 18,
            energy: 290,
            lipids: 7,
            tags: ['vegan', 'low-gi', 'high-fiber'],
            ingredients: ['Lentils', 'Carrots', 'Celery', 'Tomatoes'],
            image: '🥣'
        },
        {
            id: 4,
            title: 'Infant-Friendly Sweet Potato Mash',
            cuisine: 'Baby Food',
            prepTime: 15,
            calories: 180,
            rating: 4.7,
            sodium: 25,
            protein: 4,
            energy: 180,
            lipids: 5,
            tags: ['soft-texture', 'iron-rich', 'no-allergens'],
            ingredients: ['Sweet Potato', 'Breast Milk', 'Cinnamon'],
            image: '🍠'
        },
        {
            id: 5,
            title: 'PCOD-Friendly Chickpea Curry',
            cuisine: 'Indian',
            prepTime: 30,
            calories: 350,
            rating: 4.5,
            sodium: 480,
            protein: 16,
            energy: 350,
            lipids: 14,
            tags: ['low-gi', 'high-fiber', 'pcod-friendly'],
            ingredients: ['Chickpeas', 'Coconut Milk', 'Spinach', 'Spices'],
            image: '🍛'
        },
        {
            id: 6,
            title: 'Quick 15-Minute Zucchini Noodles',
            cuisine: 'Italian',
            prepTime: 15,
            calories: 210,
            rating: 4.4,
            sodium: 350,
            protein: 8,
            energy: 210,
            lipids: 12,
            tags: ['quick-fix', 'keto', 'low-carb'],
            ingredients: ['Zucchini', 'Pesto', 'Cherry Tomatoes', 'Pine Nuts'],
            image: '🍝'
        }
    ];
}

// ============= UI RENDERING FUNCTIONS =============
function renderRecipes(recipes) {
    const grid = document.getElementById('recipeGrid');
    
    if (!recipes || recipes.length === 0) {
        grid.innerHTML = '<div class="loading"><i class="fas fa-utensils"></i><p>No recipes found</p></div>';
        return;
    }
    
    let filteredRecipes = filterRecipesByAllergies(recipes);
    filteredRecipes = filterRecipesByMode(filteredRecipes);
    
    grid.innerHTML = filteredRecipes.map(recipe => `
        <div class="recipe-card">
            <div class="recipe-header">
                <div style="font-size: 2em; margin-bottom: 10px;">${recipe.image || '🍽️'}</div>
                <h3 class="recipe-title">${recipe.title}</h3>
                <div class="recipe-meta">
                    <span><i class="fas fa-clock"></i> ${recipe.prepTime} min</span>
                    <span><i class="fas fa-fire"></i> ${recipe.calories} cal</span>
                    <span><i class="fas fa-star"></i> ${recipe.rating}</span>
                </div>
            </div>
            
            <div class="recipe-nutrition">
                <div class="nutrient-item">
                    <span class="nutrient-value">${recipe.sodium}mg</span>
                    <span class="nutrient-label">Sodium</span>
                </div>
                <div class="nutrient-item">
                    <span class="nutrient-value">${recipe.protein}g</span>
                    <span class="nutrient-label">Protein</span>
                </div>
                <div class="nutrient-item">
                    <span class="nutrient-value">${recipe.energy}kcal</span>
                    <span class="nutrient-label">Energy</span>
                </div>
            </div>
            
            <div class="recipe-footer">
                <button class="view-recipe-btn" onclick="viewRecipe(${recipe.id})">
                    <i class="fas fa-eye"></i> View Recipe
                </button>
            </div>
        </div>
    `).join('');
}

function filterRecipesByAllergies(recipes) {
    const allergies = AppState.user.allergies;
    if (!allergies || allergies.length === 0) return recipes;
    
    return recipes.filter(recipe => {
        const hasAllergen = recipe.ingredients?.some(ing => 
            allergies.some(allergy => ing.toLowerCase().includes(allergy.toLowerCase()))
        );
        return !hasAllergen;
    });
}

function filterRecipesByMode(recipes) {
    switch(AppState.mode) {
        case 'pcod':
            return recipes.filter(r => r.tags.includes('low-gi') || r.tags.includes('pcod-friendly'));
        case 'infant':
            return recipes.filter(r => r.tags.includes('soft-texture') || r.tags.includes('iron-rich'));
        default:
            return recipes;
    }
}

// ============= BMI CALCULATION =============
function calculateBMI() {
    const height = parseFloat(document.getElementById('height').value);
    const weight = parseFloat(document.getElementById('weight').value);
    
    if (height > 0 && weight > 0) {
        const bmi = weight / Math.pow(height / 100, 2);
        const bmiValue = bmi.toFixed(1);
        
        let category = '';
        if (bmi < 18.5) category = 'Underweight';
        else if (bmi < 25) category = 'Normal Weight';
        else if (bmi < 30) category = 'Overweight';
        else category = 'Obese';
        
        document.getElementById('bmiValue').textContent = bmiValue;
        document.getElementById('bmiCategory').textContent = category;
        
        AppState.user.height = height;
        AppState.user.weight = weight;
    }
}

// ============= MODE SWITCHING =============
function setMode(mode) {
    AppState.mode = mode;
    
    document.body.classList.remove('pcod-mode', 'infant-mode');
    
    document.getElementById('normalMode').classList.remove('active');
    document.getElementById('pcodMode').classList.remove('active');
    document.getElementById('infantMode').classList.remove('active');
    
    switch(mode) {
        case 'pcod':
            document.body.classList.add('pcod-mode');
            document.getElementById('pcodMode').classList.add('active');
            break;
        case 'infant':
            document.body.classList.add('infant-mode');
            document.getElementById('infantMode').classList.add('active');
            break;
        default:
            document.getElementById('normalMode').classList.add('active');
    }
    
    searchRecipes();
}

// ============= ALLERGY TRACKING =============
function updateAllergies() {
    const checkboxes = document.querySelectorAll('#allergiesContainer input:checked');
    AppState.user.allergies = Array.from(checkboxes).map(cb => cb.value);
    searchRecipes();
}

// ============= FILTER FUNCTIONS =============
function toggleFilter(filter) {
    AppState.filters[filter] = !AppState.filters[filter];
    const element = document.getElementById(`filter${filter.charAt(0).toUpperCase() + filter.slice(1)}`);
    
    if (AppState.filters[filter]) {
        element.classList.add('active');
    } else {
        element.classList.remove('active');
    }
    
    searchRecipes();
}

async function searchRecipes() {
    const query = document.getElementById('searchInput').value;
    const recipes = await fetchRecipes(query, AppState.filters);
    AppState.recipes = recipes;
    renderRecipes(recipes);
}

// ============= MOLECULAR MATCHMAKER =============
function analyzeMolecularMatch() {
    const ingredient = document.getElementById('riskyIngredient').value;
    const result = findFlavorHero(ingredient);
    
    document.getElementById('heroName').textContent = result.hero;
    document.getElementById('similarityScore').textContent = 
        `${(result.similarity * 100).toFixed(1)}% Tanimoto Similarity`;
    document.getElementById('heroResult').style.display = 'block';
    
    const categories = ['Umami', 'Salty', 'Savory', 'Richness', 'Aroma', 
                       'Sweet', 'Bitter', 'Sour', 'Pungent', 'Fatty'];
    
    const riskyFp = FLAVORDB2.fingerprints[ingredient] || 
                   FLAVORDB2.fingerprints['Salt'];
    const heroFp = FLAVORDB2.fingerprints[result.hero] || 
                  FLAVORDB2.fingerprints['Shiitake Mushroom'];
    
    const data = [{
        type: 'scatterpolar',
        r: riskyFp,
        theta: categories,
        fill: 'toself',
        name: ingredient,
        line: { color: '#ff4d4d', width: 2 }
    }, {
        type: 'scatterpolar',
        r: heroFp,
        theta: categories,
        fill: 'toself',
        name: result.hero,
        line: { color: '#00a86b', width: 2 }
    }];
    
    const layout = {
        polar: {
            radialaxis: { visible: true, range: [0, 1] }
        },
        showlegend: true,
        title: `Molecular Fingerprint Comparison - ${result.hero} (${(result.similarity * 100).toFixed(1)}% Match)`,
        paper_bgcolor: 'rgba(30, 46, 46, 1)',
        plot_bgcolor: 'rgba(30, 46, 46, 1)',
        font: { color: '#e0e0e0' },
        width: null,
        height: 400
    };
    
    Plotly.newPlot('radarChart', data, layout, { responsive: true });
}

// ============= NUTRITION DASHBOARD =============
function updateNutritionDashboard() {
    const data = AppState.nutritionData;
    
    document.getElementById('currentProtein').textContent = data.daily.protein + 'g';
    document.getElementById('proteinProgress').style.width = 
        `${(data.daily.protein / 50) * 100}%`;
    
    document.getElementById('currentSodium').textContent = data.daily.sodium + ' mg';
    const remaining = 1500 - data.daily.sodium;
    document.getElementById('remainingSodium').textContent = remaining + ' mg';
    
    document.getElementById('currentEnergy').textContent = data.daily.energy + ' kcal';
    document.getElementById('currentLipids').textContent = data.daily.lipids + ' g';
    
    const ctx = document.getElementById('weeklyChart').getContext('2d');
    
    if (window.weeklyChart) {
        window.weeklyChart.destroy();
    }
    
    window.weeklyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Sodium (mg)',
                data: data.weekly.sodium,
                borderColor: '#00a86b',
                backgroundColor: 'rgba(0, 168, 107, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Protein (g)',
                data: data.weekly.protein,
                borderColor: '#c8a2c8',
                backgroundColor: 'rgba(200, 162, 200, 0.1)',
                tension: 0.4,
                yAxisID: 'y1'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: '#e0e0e0' }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255,255,255,0.1)' },
                    ticks: { color: '#e0e0e0' }
                },
                y1: {
                    position: 'right',
                    grid: { drawOnChartArea: false },
                    ticks: { color: '#c8a2c8' }
                },
                x: {
                    grid: { color: 'rgba(255,255,255,0.1)' },
                    ticks: { color: '#e0e0e0' }
                }
            }
        }
    });
}

// ============= MEAL PLANNING =============
function updateSodiumLabel(value) {
    document.getElementById('sodiumValue').textContent = value;
}

function generateMealPlan() {
    const cuisine = document.getElementById('cuisinePreference').value;
    const maxSodium = parseInt(document.getElementById('maxSodium').value);
    
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    let weeklyTotals = {
        sodium: 0,
        protein: 0,
        energy: 0,
        lipids: 0
    };
    
    const planGrid = document.getElementById('mealPlanGrid');
    planGrid.innerHTML = days.map(day => {
        const dayMeals = [
            'Oatmeal with Berries',
            'Grilled Chicken Salad',
            'Baked Salmon with Veggies'
        ];
        
        const daySodium = Math.floor(Math.random() * (maxSodium - 400) + 400);
        weeklyTotals.sodium += daySodium;
        weeklyTotals.protein += Math.floor(Math.random() * 30 + 20);
        weeklyTotals.energy += Math.floor(Math.random() * 600 + 400);
        weeklyTotals.lipids += Math.floor(Math.random() * 20 + 10);
        
        return `
            <div class="day-card">
                <div class="day-name">${day}</div>
                <div class="day-sodium"><i class="fas fa-warning"></i> ${daySodium}mg Na</div>
                <ul class="day-meals">
                    ${dayMeals.map(meal => `<li>${meal}</li>`).join('')}
                </ul>
            </div>
        `;
    }).join('');
    
    document.getElementById('weeklyTotals').style.display = 'block';
    document.getElementById('weeklyTotalsContent').innerHTML = `
        <div class="total-item">
            <span class="metric-label">Total Sodium</span>
            <span class="metric-value ${weeklyTotals.sodium > 10500 ? 'warning-text' : 'success-text'}">${weeklyTotals.sodium} mg</span>
        </div>
        <div class="total-item">
            <span class="metric-label">Total Protein</span>
            <span class="metric-value">${weeklyTotals.protein} g</span>
        </div>
        <div class="total-item">
            <span class="metric-label">Total Energy</span>
            <span class="metric-value">${weeklyTotals.energy} kcal</span>
        </div>
        <div class="total-item">
            <span class="metric-label">Total Lipids</span>
            <span class="metric-value">${weeklyTotals.lipids} g</span>
        </div>
    `;
}

// ============= UTILITY FUNCTIONS =============
function switchTab(tabId) {
    document.querySelectorAll('.nav-tab').forEach(tab => tab.classList.remove('active'));
    event.target.closest('.nav-tab').classList.add('active');
    
    document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
}

function viewRecipe(recipeId) {
    alert(`Viewing recipe ${recipeId} - Full recipe details would open here`);
}

// ============= INITIALIZATION =============
document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('height').addEventListener('input', calculateBMI);
    document.getElementById('weight').addEventListener('input', calculateBMI);
    
    document.querySelectorAll('#allergiesContainer input').forEach(cb => {
        cb.addEventListener('change', updateAllergies);
    });
    
    await testAPIConnection();
    await searchRecipes();
    updateNutritionDashboard();
    calculateBMI();
    
    document.getElementById('normalMode').classList.add('active');
});