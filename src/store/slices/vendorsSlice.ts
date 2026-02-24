import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { supabase } from '../../../lib/supabase';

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
    const { data, error } = await supabase
      .from('vendors')
      .select('*')
      .order('rating', { ascending: false })
      .limit(20);

    if (error) {
      console.error('Error fetching vendors:', error);
      throw new Error(error.message);
    }

    return data || [];
  }
);

export const searchVendors = createAsyncThunk(
  'vendors/search',
  async (query: string) => {
    const searchTerm = query.toLowerCase();
    
    const { data, error } = await supabase
      .from('vendors')
      .select('*')
      .or(`name.ilike.%${searchTerm}%,category.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%,location.ilike.%${searchTerm}%`)
      .order('rating', { ascending: false });

    if (error) {
      console.error('Error searching vendors:', error);
      throw new Error(error.message);
    }

    return data || [];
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