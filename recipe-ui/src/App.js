import axios from 'axios';
import { useEffect, useState } from 'react';
import './App.css';

// The URL for your running backend API
const API_URL = 'http://localhost:3000/api/recipes';

function App() {
  // State to store all application data
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(15);
  const [totalPages, setTotalPages] = useState(1);
  const [searchFilters, setSearchFilters] = useState({ title: '', cuisine: '' });
  const [isLoading, setIsLoading] = useState(true);

  // This effect hook fetches data when the page, limit, or search filters change
  useEffect(() => {
    const fetchRecipes = async () => {
      setIsLoading(true);
      
      let url = API_URL;
      const params = { page: currentPage, limit };
      
      // If a search filter is active, switch to the search endpoint
      if (searchFilters.title || searchFilters.cuisine) {
        url = `${API_URL}/search`;
        if (searchFilters.title) params.title = searchFilters.title;
        if (searchFilters.cuisine) params.cuisine = searchFilters.cuisine;
        delete params.page; // Search endpoint doesn't need pagination
        delete params.limit;
      }

      try {
        const response = await axios.get(url, { params });
        setRecipes(response.data.data || []);
        
        // Update total pages for the main paginated list
        if (response.data.total) {
            setTotalPages(Math.ceil(response.data.total / limit));
        }

      } catch (error) {
        console.error("Failed to fetch recipes:", error);
        setRecipes([]);
      }
      setIsLoading(false);
    };

    fetchRecipes();
  }, [currentPage, limit, searchFilters]); // Dependencies for the effect

  // Handler for changes in the search input fields
  const handleSearchChange = (e) => {
    const { name, value } = e.target;
    setSearchFilters(prevFilters => ({ ...prevFilters, [name]: value }));
    setCurrentPage(1); // Reset to page 1 for a new search
  };
  
  return (
    <div className="container">
      <h1>Recipe Finder 🍳</h1>
      
      <table className="recipes-table">
        <thead>
          <tr className="search-filters">
            <th>Title <br /><input type="text" name="title" value={searchFilters.title} onChange={handleSearchChange} placeholder="Search title..." /></th>
            <th>Cuisine <br /><input type="text" name="cuisine" value={searchFilters.cuisine} onChange={handleSearchChange} placeholder="Search cuisine..." /></th>
            <th>Rating</th>
            <th>Total Time</th>
            <th>Serves</th>
          </tr>
        </thead>
        <tbody>
          {isLoading ? (
            <tr><td colSpan="5">Loading...</td></tr>
          ) : recipes.length > 0 ? (
            recipes.map(recipe => (
              <tr key={recipe.id} onClick={() => setSelectedRecipe(recipe)}>
                <td>{recipe.title}</td>
                <td>{recipe.cuisine}</td>
                <td className="rating-stars">{'★'.repeat(Math.round(recipe.rating)) + '☆'.repeat(5 - Math.round(recipe.rating))}</td>
                <td>{recipe.total_time || 'N/A'} min</td>
                <td>{recipe.serves || 'N/A'}</td>
              </tr>
            ))
          ) : (
            <tr><td colSpan="5">No recipes found.</td></tr>
          )}
        </tbody>
      </table>

      <div className="pagination">
        <button onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>Previous</button>
        <span>Page {currentPage} of {totalPages}</span>
        <button onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage >= totalPages}>Next</button>
        <select value={limit} onChange={e => setLimit(Number(e.target.value))}>
            <option value="15">15 per page</option>
            <option value="25">25 per page</option>
            <option value="50">50 per page</option>
        </select>
      </div>

      {/* Detail drawer, only visible when a recipe is selected */}
      <div className={`overlay ${selectedRecipe ? '' : 'hidden'}`} onClick={() => setSelectedRecipe(null)}></div>
      <div className={`drawer ${selectedRecipe ? 'visible' : ''}`}>
        {selectedRecipe && (
          <div>
            <button className="close-btn" onClick={() => setSelectedRecipe(null)}>&times;</button>
            <h2>{selectedRecipe.title}</h2>
            <p><strong>Cuisine:</strong> {selectedRecipe.cuisine}</p>
            <h3>Description</h3>
            <p>{selectedRecipe.description}</p>
            <h3>Nutrition</h3>
            <table>
              <tbody>
              {Object.entries(selectedRecipe.nutrients).map(([key, value]) => (
                <tr key={key}><td>{key.replace(/([A-Z])/g, ' $1').trim()}</td><td>{value}</td></tr>
              ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;