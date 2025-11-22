import React, { useState, useCallback } from 'react';
import './RecipeSubmissionForm.css';


const DIFFICULTY_OPTIONS = ['Easy', 'Medium', 'Hard'];
const CATEGORY_OPTIONS = ['Appetizer', 'Main Course', 'Dessert', 'Side Dish', 'Beverage'];
const CUISINE_OPTIONS = ['American', 'Italian', 'Mexican', 'Asian', 'Mediterranean', 'Other'];
const UNIT_OPTIONS = ['cups', 'tablespoons', 'teaspoons', 'ounces', 'pounds', 'grams', 'pieces', 'ml', 'liters', 'units', 'to taste', 'other'];
const INITIAL_INGREDIENT = { name: '', quantity: '', unit: '' };

const INITIAL_FORM_DATA = {
  title: '',
  description: '',
  servings: '',
  difficulty: '',
  category: '',
  cuisine: '',
  imageUrl: '',
  ingredients: [INITIAL_INGREDIENT],
};


const validate = (data) => {
  let newErrors = {};

 
  if (!data.title) newErrors.title = 'Recipe Title is required.';
  else if (data.title.length < 3 || data.title.length > 50) newErrors.title = 'Title must be 3-50 characters.';

  if (!data.description) newErrors.description = 'Description is required.';
  else if (data.description.length < 10 || data.description.length > 500) newErrors.description = 'Description must be 10-500 characters.';

  const servings = Number(data.servings);
  if (!data.servings) newErrors.servings = 'Servings is required.';
  else if (isNaN(servings) || servings < 1 || servings > 20) newErrors.servings = 'Servings must be a number between 1 and 20.';

  if (!data.difficulty) newErrors.difficulty = 'Difficulty Level is required.';
  if (!data.category) newErrors.category = 'Category is required.';
  if (!data.cuisine) newErrors.cuisine = 'Cuisine Type is required.';
  
  
  if (data.imageUrl && !/(http(s?):)([/|.|\w|\s|-])*\.(?:jpg|gif|png|webp|jpeg)/i.test(data.imageUrl)) {
    newErrors.imageUrl = 'Must be a valid image URL (ending with .jpg, .png, etc.).';
  }

  
  let ingredientErrors = [];
  data.ingredients.forEach((ing, index) => {
    let ingErrors = {};
    const quantity = Number(ing.quantity);

    if (!ing.name) ingErrors.name = 'Name required.';
    else if (ing.name.length < 2 || ing.name.length > 50) ingErrors.name = 'Name must be 2-50 chars.';

    if (!ing.quantity) ingErrors.quantity = 'Quantity required.';
    else if (isNaN(quantity) || quantity < 0.1 || quantity > 1000) ingErrors.quantity = 'Quantity must be 0.1-1000.';

    if (!ing.unit) ingErrors.unit = 'Unit required.';
    
    if (Object.keys(ingErrors).length > 0) {
        ingredientErrors[index] = ingErrors;
    }
  });
  
  
  if (ingredientErrors.length > 0 && ingredientErrors.some(e => Object.keys(e).length > 0)) {
      newErrors.ingredients = ingredientErrors;
  }

  return newErrors;
};



function RecipeSubmissionForm() {
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [isSubmitted, setIsSubmitted] = useState(null); 
  const [submitError, setSubmitError] = useState('');
  const [submittedRecipe, setSubmittedRecipe] = useState(null);

  
  const handleChange = useCallback((e) => {
    const { name, value, type } = e.target;
    
    
    setFormData(prevData => {
        const newData = {
            ...prevData,
            [name]: type === 'number' && value !== '' ? Number(value) : value
        };
        
        
        const allErrors = validate(newData);
        
        
        setErrors(prevErrors => ({
            ...prevErrors,
            [name]: allErrors[name] 
        }));

        return newData;
    });
  }, []);

  
  const handleIngredientChange = useCallback((index, e) => {
    const { name, value, type } = e.target;
    setFormData(prevData => {
        const newIngredients = prevData.ingredients.map((item, i) => {
            if (i === index) {
                return { 
                    ...item, 
                    [name]: type === 'number' && value !== '' ? value : value 
                };
            }
            return item;
        });

        const newData = { ...prevData, ingredients: newIngredients };
        
        
        const allErrors = validate(newData);
        setErrors(prevErrors => ({
            ...prevErrors,
            ingredients: allErrors.ingredients 
        }));
        
        return newData;
    });
  }, []);

 
  const addIngredient = useCallback(() => {
    setFormData(prevData => ({
      ...prevData,
      ingredients: [...prevData.ingredients, INITIAL_INGREDIENT],
    }));
  }, []);

  const removeIngredient = useCallback((index) => {
    setFormData(prevData => ({
      ...prevData,
      
      ingredients: prevData.ingredients.filter((_, i) => i !== index),
    }));
  }, []);
  
  
  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');
    setIsSubmitted(null);

    
    const validationErrors = validate(formData);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setIsSubmitting(false);
      return;
    }

    
    
    
    const apiSuccess = Math.random() > 0.2; 

    setTimeout(() => {
      setIsSubmitting(false);

      if (apiSuccess) {

        setIsSubmitted(true);

        setSubmittedRecipe(formData);

        setFormData(INITIAL_FORM_DATA);

      } else {
        
        setIsSubmitted(false);
        setSubmitError('Failed to submit recipe. The network connection timed out.');
      }
    }, 1500); 
  };

  
  const RecipeSummaryCard = () => {
      
      const recipe = submittedRecipe;

      
      const handleNewRecipe = () => {
        setIsSubmitted(null); 
        setSubmittedRecipe(null); 
      }

      
      if (!recipe) return null;

      return (
        <div className="success-card">
            <h2>Recipe Submitted Successfully!</h2>
            <div className="card-content">
                <img src={recipe.imageUrl || 'https://via.placeholder.com/600x300?text=Recipe+Image+Placeholder'} alt={recipe.title || 'Recipe Image'} className="recipe-image-preview" />
                <h3>{recipe.title}</h3>
                <p><strong>Description:</strong> {recipe.description}</p>
                <div className="summary-details">
                    <p><strong>Servings:</strong> {recipe.servings}</p>
                    <p><strong>Difficulty:</strong> <span className={`badge ${recipe.difficulty.toLowerCase()}`}>{recipe.difficulty}</span></p>
                    <p><strong>Category:</strong> {recipe.category} | <strong>Cuisine:</strong> {recipe.cuisine}</p>
                </div>
                
                <h4>Ingredients ({recipe.ingredients.length}):</h4>
                <ul>
                    {recipe.ingredients.map((ing, i) => (
                        <li key={i}>{ing.quantity} {ing.unit} of {ing.name}</li>
                    ))}
                </ul>
                
                <button onClick={handleNewRecipe} className="new-recipe-button">
                  Submit Another Recipe
                </button>
            </div>
        </div>
      );
  };

  
  const renderIngredientInput = (ing, index) => {
    
    const ingError = errors.ingredients && errors.ingredients[index] ? errors.ingredients[index] : {};
    
    return (
      <div key={index} className="ingredient-group">
        <div className="input-group">
          <label>Name</label>
          <input
            type="text"
            name="name"
            value={ing.name}
            onChange={(e) => handleIngredientChange(index, e)}
            placeholder="e.g., All-purpose flour"
            maxLength={50}
            className={ingError?.name ? 'input-error' : ''}
          />
          {ingError?.name && <p className="error-text">{ingError.name}</p>}
        </div>
        
        <div className="input-group quantity-unit-group">
          <div className="quantity-field">
            <label>Quantity</label>
            <input
              placeholder='Counter'
              type="number"
              name="quantity"
              value={ing.quantity}
              onChange={(e) => handleIngredientChange(index, e)}
              min="0.1"
              max="1000"
              step="0.1"
              className={ingError?.quantity ? 'input-error' : ''}
            />
            {ingError?.quantity && <p className="error-text">{ingError.quantity}</p>}
          </div>
          
          <div className="unit-field">
            <label>Unit</label>
            <select
              name="unit"
              value={ing.unit}
              onChange={(e) => handleIngredientChange(index, e)}
              className={ingError?.unit ? 'input-error' : ''}
            >
              <option value="">Select Unit</option>
              {UNIT_OPTIONS.map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
            {ingError?.unit && <p className="error-text">{ingError.unit}</p>}
          </div>
        </div>

        <button 
          type="button" 
          onClick={() => removeIngredient(index)}
          disabled={formData.ingredients.length === 1}
          className="remove-button"
        >
          Remove
        </button>
      </div>
    );
  };
  
  // --- Main Render Logic ---
  if (isSubmitted === true && submittedRecipe) {
      return <RecipeSummaryCard />;
  }

  return (
    <div className="recipe-form-container">
      <h1>Recipe Submission Form</h1>
      
      
      {isSubmitted === false && (
          <p className="submission-error-message">{submitError || 'An unexpected error occurred during submission.'}</p>
      )}

      <form onSubmit={handleSubmit}>
        
        
        <section className="form-section">
            <h2>Recipe Details</h2>
            
            <div className="input-group">
                <label htmlFor="title">Recipe Title</label>
                <input
                    id="title"
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g., Classic Spaghetti Carbonara"
                    minLength={3}
                    maxLength={50}
                    className={errors.title ? 'input-error' : ''}
                />
                {errors.title && <p className="error-text">{errors.title}</p>}
            </div>

            <div className="input-group">
                <label htmlFor="description">Directions</label>
                <textarea
                    id="description"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Tell us how you make your recipe..."
                    minLength={10}
                    maxLength={500}
                    rows={7}
                    className={errors.description ? 'input-error' : ''}
                ></textarea>
                {errors.description && <p className="error-text">{errors.description}</p>}
            </div>
            
            <div className="">
                <div className="input-group">
                    <label htmlFor="servings">Servings</label>
                    <input
                        placeholder='Use the counter to set how many servings...'
                        id="servings"
                        type="number"
                        name="servings"
                        value={formData.servings}
                        onChange={handleChange}
                        min="1"
                        max="20"
                        step="1"
                        className={errors.servings ? 'input-error' : ''}
                    />
                    {errors.servings && <p className="error-text">{errors.servings}</p>}
                </div>
            </div>
            
            <div className="">
                <div className="input-group">
                    <label htmlFor="category">Category*</label>
                    <select
                        id="category"
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className={errors.category ? 'input-error' : ''}
                    >
                        <option value="">Select Category</option>
                        {CATEGORY_OPTIONS.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                    {errors.category && <p className="error-text">{errors.category}</p>}
                </div>

                <div className="input-group">
                    <label htmlFor="cuisine">Cuisine Type*</label>
                    <select
                        id="cuisine"
                        name="cuisine"
                        value={formData.cuisine}
                        onChange={handleChange}
                        className={errors.cuisine ? 'input-error' : ''}
                    >
                        <option value="">Select Cuisine</option>
                        {CUISINE_OPTIONS.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                    {errors.cuisine && <p className="error-text">{errors.cuisine}</p>}
                </div>
            </div>

            <div className="input-group">
                    <label htmlFor="difficulty">Difficulty Level</label>
                    <select
                        id="difficulty"
                        name="difficulty"
                        value={formData.difficulty}
                        onChange={handleChange}
                        className={errors.difficulty ? 'input-error' : ''}
                    >
                        <option value="">Select Difficulty</option>
                        {DIFFICULTY_OPTIONS.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                    {errors.difficulty && <p className="error-text">{errors.difficulty}</p>}
                </div>

            <div className="input-group">
                <label htmlFor="imageUrl">Recipe Image URL</label>
                <input
                    id="imageUrl"
                    type="url"
                    name="imageUrl"
                    value={formData.imageUrl}
                    onChange={handleChange}
                    placeholder="https://example.com/my-recipe-photo.jpg"
                    className={errors.imageUrl ? 'input-error' : ''}
                />
                {errors.imageUrl && <p className="error-text">{errors.imageUrl}</p>}
            </div>
        </section>

      
        <section className="form-section">
            <h2>Ingredients</h2>
            <h3 className="section-description"> This make the where you input the Ingredients if you have multiple ingredients just click the button add for another...</h3>
            
            <div className="ingredients-list">
                {formData.ingredients.map(renderIngredientInput)}
            </div>
            
            <button type="button" onClick={addIngredient} className="add-button">
                + Add Ingredient
            </button>
           
            {errors.ingredients && <p className="error-text full-width-error">Please complete all required ingredient fields with valid data.</p>}
        </section>
        
        
        <div className="submission-area">
            <button type="submit" disabled={isSubmitting} className="submit-button">
                {isSubmitting ? 'Submitting...' : 'Submit Recipe'}
            </button>
        </div>
      </form>
    </div>
  );
}



export default RecipeSubmissionForm;