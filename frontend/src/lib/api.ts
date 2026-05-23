const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

/**
 * Base fetch API client that handles authentication and profile-scoped headers.
 */
async function request(endpoint: string, options: RequestInit = {}) {
  const url = `${BASE_URL}${endpoint}`;
  
  // Create headers object
  const headers = new Headers(options.headers || {});
  
  // Set JSON content-type by default unless overridden
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Inject JWT authorization token if present
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('chillflix_token');
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    // Inject active profile ID if present
    const profileId = localStorage.getItem('chillflix_profile_id');
    if (profileId) {
      headers.set('x-profile-id', profileId);
    }
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = 'An error occurred while fetching data.';
    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorMessage;
    } catch {
      // Body is not JSON
    }
    throw new Error(errorMessage);
  }

  // Return empty object for 204 or empty response
  if (response.status === 204) {
    return null;
  }

  try {
    return await response.json();
  } catch {
    return null;
  }
}

export const api = {
  get: (endpoint: string, options?: RequestInit) => 
    request(endpoint, { ...options, method: 'GET' }),
    
  post: (endpoint: string, body: any, options?: RequestInit) => 
    request(endpoint, { 
      ...options, 
      method: 'POST', 
      body: body instanceof FormData ? body : JSON.stringify(body) 
    }),
    
  put: (endpoint: string, body: any, options?: RequestInit) => 
    request(endpoint, { 
      ...options, 
      method: 'PUT', 
      body: body instanceof FormData ? body : JSON.stringify(body) 
    }),
    
  delete: (endpoint: string, options?: RequestInit) => 
    request(endpoint, { ...options, method: 'DELETE' }),
};
