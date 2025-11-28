/**
 * Unit tests for Supabase configuration module.
 * 
 * Note: This module executes at import time, making it challenging to test
 * error cases with Jest's module system. These tests verify:
 * 1. The module exports correctly when properly configured
 * 2. The client is properly initialized
 * 
 * For error case testing (missing env vars), consider:
 * - Integration tests with actual environment setup
 * - Refactoring the module to extract initialization logic
 */

describe('Supabase Configuration', () => {
  it('should export supabase client', () => {
    const supabaseModule = require('../../config/supabase');
    expect(supabaseModule).toHaveProperty('supabase');
    expect(supabaseModule.supabase).toBeDefined();
  });

  it('should have supabase client with from method', () => {
    const supabaseModule = require('../../config/supabase');
    const { supabase } = supabaseModule;
    
    expect(supabase).toBeDefined();
    expect(typeof supabase.from).toBe('function');
  });

  it('should export supabase as a named export (not default)', () => {
    const supabaseModule = require('../../config/supabase');
    expect(supabaseModule.supabase).toBeDefined();
    expect(supabaseModule.default).toBeUndefined();
  });

  it('should initialize client with correct structure', () => {
    const supabaseModule = require('../../config/supabase');
    const { supabase } = supabaseModule;
    
    // Verify it's a Supabase client-like object
    expect(supabase).toBeDefined();
    expect(supabase.from).toBeDefined();
    expect(typeof supabase.from).toBe('function');
  });
});
