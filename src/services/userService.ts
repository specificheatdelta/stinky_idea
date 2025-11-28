import { supabase } from '../config/supabase';
import { User, CreateUserRequest, UpdateUserRequest } from '../types/user';

export class UserService {
  /**
   * Create a new user
   */
  async createUser(userData: CreateUserRequest): Promise<User> {
    const { firstName, lastInitial, phoneNumber, lifeGoal, dateToHitGoal } = userData;

    // Validate required fields
    if (!firstName || !lastInitial || !lifeGoal || !dateToHitGoal) {
      throw new Error('Missing required fields: firstName, lastInitial, lifeGoal, and dateToHitGoal are required');
    }

    // Validate lastInitial is a single character
    if (lastInitial.length !== 1) {
      throw new Error('lastInitial must be a single character');
    }

    // Validate date format
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(dateToHitGoal)) {
      throw new Error('dateToHitGoal must be in YYYY-MM-DD format');
    }

    const { data, error } = await supabase
      .from('users')
      .insert({
        first_name: firstName,
        last_initial: lastInitial,
        phone_number: phoneNumber || null,
        life_goal: lifeGoal,
        date_to_hit_goal: dateToHitGoal,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create user: ${error.message}`);
    }

    return data as User;
  }

  /**
   * Get a user by ID
   */
  async getUserById(id: number): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No rows returned
        return null;
      }
      throw new Error(`Failed to get user: ${error.message}`);
    }

    return data as User;
  }

  /**
   * Update a user by ID
   */
  async updateUser(id: number, userData: UpdateUserRequest): Promise<User> {
    // Validate lastInitial if provided
    if (userData.lastInitial && userData.lastInitial.length !== 1) {
      throw new Error('lastInitial must be a single character');
    }

    // Validate date format if provided
    if (userData.dateToHitGoal) {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(userData.dateToHitGoal)) {
        throw new Error('dateToHitGoal must be in YYYY-MM-DD format');
      }
    }

    // Build update object, converting camelCase to snake_case
    const updateData: any = {};
    if (userData.firstName !== undefined) updateData.first_name = userData.firstName;
    if (userData.lastInitial !== undefined) updateData.last_initial = userData.lastInitial;
    if (userData.phoneNumber !== undefined) updateData.phone_number = userData.phoneNumber || null;
    if (userData.lifeGoal !== undefined) updateData.life_goal = userData.lifeGoal;
    if (userData.dateToHitGoal !== undefined) updateData.date_to_hit_goal = userData.dateToHitGoal;

    // Add updated_at timestamp
    updateData.updated_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        throw new Error(`User with id ${id} not found`);
      }
      throw new Error(`Failed to update user: ${error.message}`);
    }

    return data as User;
  }

  /**
   * Delete a user by ID
   */
  async deleteUser(id: number): Promise<boolean> {
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`Failed to delete user: ${error.message}`);
    }

    // Check if any rows were actually deleted
    const user = await this.getUserById(id);
    if (user) {
      throw new Error(`User with id ${id} was not deleted`);
    }

    return true;
  }
}


