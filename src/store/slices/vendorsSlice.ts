import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export interface Vendor {
  id: string;
  name: string;
  category: string;
  location: string;
  price_range: string;
  rating: number;
  description?: string;
  contact_info?: {
    phone?: string;
    email?: string;
    website?: string;
  };
  tags?: string[];
}

interface VendorsState {
  vendors: Vendor[];
  searchResults: Vendor[];
  loading: boolean;
  error: string | null;
}

const initialState: VendorsState = {
  vendors: [],
  searchResults: [],
  loading: false,
  error: null,
};

// Async thunks
export const fetchTopRatedVendors = createAsyncThunk(
  'vendors/fetchTopRated',
  async () => {
    // Mock data for now
    return [
      {
        id: '1',
        name: 'Sweet Dreams Bakery',
        category: 'catering',
        location: 'Manhattan, NYC',
        price_range: '$$',
        rating: 4.8,
        description: 'Artisanal cakes and pastries for special occasions',
        contact_info: {
          phone: '+1-555-0123',
          email: 'orders@sweetdreamsbakery.com',
          website: 'https://sweetdreamsbakery.com',
        },
        tags: ['cakes', 'desserts', 'custom orders'],
      },
      {
        id: '2',
        name: 'Elegant Events Photography',
        category: 'photography',
        location: 'Brooklyn, NYC',
        price_range: '$$$',
        rating: 4.9,
        description: 'Professional event photography with a creative touch',
        contact_info: {
          phone: '+1-555-0456',
          email: 'info@eleganteventsphoto.com',
          website: 'https://eleganteventsphoto.com',
        },
        tags: ['wedding', 'portrait', 'event photography'],
      },
    ];
  }
);

export const searchVendors = createAsyncThunk(
  'vendors/search',
  async (query: string) => {
    // Mock search for now
    const allVendors = [
      {
        id: '1',
        name: 'Sweet Dreams Bakery',
        category: 'catering',
        location: 'Manhattan, NYC',
        price_range: '$$',
        rating: 4.8,
        description: 'Artisanal cakes and pastries for special occasions',
        tags: ['cakes', 'desserts', 'custom orders'],
      },
    ];
    
    return allVendors.filter(vendor => 
      vendor.name.toLowerCase().includes(query.toLowerCase()) ||
      vendor.category.toLowerCase().includes(query.toLowerCase())
    );
  }
);

const vendorsSlice = createSlice({
  name: 'vendors',
  initialState,
  reducers: {
    clearSearchResults: (state) => {
      state.searchResults = [];
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch top rated vendors
      .addCase(fetchTopRatedVendors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTopRatedVendors.fulfilled, (state, action) => {
        state.loading = false;
        state.vendors = action.payload;
      })
      .addCase(fetchTopRatedVendors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch vendors';
      })
      // Search vendors
      .addCase(searchVendors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(searchVendors.fulfilled, (state, action) => {
        state.loading = false;
        state.searchResults = action.payload;
      })
      .addCase(searchVendors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to search vendors';
      });
  },
});

export const { clearSearchResults, clearError } = vendorsSlice.actions;
export default vendorsSlice.reducer;