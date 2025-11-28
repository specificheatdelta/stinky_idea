import { UserService } from '../../services/userService';
import { supabase } from '../../config/supabase';
import { User, CreateUserRequest, UpdateUserRequest } from '../../types/user';

// Type the mocked supabase
const mockSupabase = supabase as jest.Mocked<typeof supabase>;

describe('UserService', () => {
  let userService: UserService;
  let mockFrom: any;
  let mockInsert: any;
  let mockSelect: any;
  let mockUpdate: any;
  let mockDelete: any;
  let mockEq: any;
  let mockSingle: any;

  beforeEach(() => {
    userService = new UserService();
    jest.clearAllMocks();

    // Setup mock chain
    mockSingle = jest.fn();
    mockEq = jest.fn();
    mockSelect = jest.fn();
    mockInsert = jest.fn();
    mockUpdate = jest.fn();
    mockDelete = jest.fn();

    mockFrom = jest.fn(() => ({
      insert: mockInsert,
      select: mockSelect,
      update: mockUpdate,
      delete: mockDelete,
    }));

    mockSupabase.from = mockFrom;
  });

  describe('createUser', () => {
    const validUserData: CreateUserRequest = {
      firstName: 'John',
      lastInitial: 'D',
      phoneNumber: '123-456-7890',
      lifeGoal: 'Become a software engineer',
      dateToHitGoal: '2025-12-31',
    };

    const expectedUser: User = {
      id: 1,
      first_name: 'John',
      last_initial: 'D',
      phone_number: '123-456-7890',
      life_goal: 'Become a software engineer',
      date_to_hit_goal: '2025-12-31',
    };

    it('should create a user successfully with all fields', async () => {
      mockInsert.mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: expectedUser, error: null }),
        }),
      });

      const result = await userService.createUser(validUserData);

      expect(result).toEqual(expectedUser);
      expect(mockFrom).toHaveBeenCalledWith('users');
      expect(mockInsert).toHaveBeenCalledWith({
        first_name: 'John',
        last_initial: 'D',
        phone_number: '123-456-7890',
        life_goal: 'Become a software engineer',
        date_to_hit_goal: '2025-12-31',
      });
    });

    it('should create a user successfully without phone number', async () => {
      const userDataWithoutPhone = { ...validUserData };
      delete userDataWithoutPhone.phoneNumber;

      mockInsert.mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({
            data: { ...expectedUser, phone_number: null },
            error: null,
          }),
        }),
      });

      const result = await userService.createUser(userDataWithoutPhone);

      expect(result.phone_number).toBeNull();
      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          phone_number: null,
        })
      );
    });

    it('should throw error when firstName is missing', async () => {
      const invalidData = { ...validUserData };
      delete (invalidData as any).firstName;

      await expect(userService.createUser(invalidData)).rejects.toThrow(
        'Missing required fields: firstName, lastInitial, lifeGoal, and dateToHitGoal are required'
      );
    });

    it('should throw error when lastInitial is missing', async () => {
      const invalidData = { ...validUserData };
      delete (invalidData as any).lastInitial;

      await expect(userService.createUser(invalidData)).rejects.toThrow(
        'Missing required fields: firstName, lastInitial, lifeGoal, and dateToHitGoal are required'
      );
    });

    it('should throw error when lastInitial is not a single character', async () => {
      const invalidData = { ...validUserData, lastInitial: 'AB' };

      await expect(userService.createUser(invalidData)).rejects.toThrow(
        'lastInitial must be a single character'
      );
    });

    it('should throw error when dateToHitGoal has invalid format', async () => {
      const invalidData = { ...validUserData, dateToHitGoal: '31-12-2025' };

      await expect(userService.createUser(invalidData)).rejects.toThrow(
        'dateToHitGoal must be in YYYY-MM-DD format'
      );
    });

    it('should throw error when Supabase returns an error', async () => {
      mockInsert.mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({
            data: null,
            error: { message: 'Database error' },
          }),
        }),
      });

      await expect(userService.createUser(validUserData)).rejects.toThrow(
        'Failed to create user: Database error'
      );
    });
  });

  describe('getUserById', () => {
    const expectedUser: User = {
      id: 1,
      first_name: 'John',
      last_initial: 'D',
      phone_number: '123-456-7890',
      life_goal: 'Become a software engineer',
      date_to_hit_goal: '2025-12-31',
    };

    it('should get a user by id successfully', async () => {
      const mockEqForGet = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({ data: expectedUser, error: null }),
      });
      
      mockSelect.mockReturnValue({
        eq: mockEqForGet,
      });

      const result = await userService.getUserById(1);

      expect(result).toEqual(expectedUser);
      expect(mockFrom).toHaveBeenCalledWith('users');
      expect(mockSelect).toHaveBeenCalledWith('*');
      expect(mockEqForGet).toHaveBeenCalledWith('id', 1);
    });

    it('should return null when user is not found', async () => {
      const mockEqForNotFound = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({
          data: null,
          error: { code: 'PGRST116', message: 'No rows returned' },
        }),
      });
      
      mockSelect.mockReturnValue({
        eq: mockEqForNotFound,
      });

      const result = await userService.getUserById(999);

      expect(result).toBeNull();
      expect(mockEqForNotFound).toHaveBeenCalledWith('id', 999);
    });

    it('should throw error when Supabase returns non-404 error', async () => {
      const mockEqForError = jest.fn().mockReturnValue({
        single: jest.fn().mockResolvedValue({
          data: null,
          error: { code: 'OTHER_ERROR', message: 'Database connection error' },
        }),
      });
      
      mockSelect.mockReturnValue({
        eq: mockEqForError,
      });

      await expect(userService.getUserById(1)).rejects.toThrow(
        'Failed to get user: Database connection error'
      );
      expect(mockEqForError).toHaveBeenCalledWith('id', 1);
    });
  });

  describe('updateUser', () => {
    const existingUser: User = {
      id: 1,
      first_name: 'John',
      last_initial: 'D',
      phone_number: '123-456-7890',
      life_goal: 'Become a software engineer',
      date_to_hit_goal: '2025-12-31',
    };

    it('should update a user successfully with all fields', async () => {
      const updateData: UpdateUserRequest = {
        firstName: 'Jane',
        lastInitial: 'S',
        phoneNumber: '987-654-3210',
        lifeGoal: 'Start a business',
        dateToHitGoal: '2026-06-30',
      };

      const updatedUser: User = {
        ...existingUser,
        ...updateData,
        first_name: 'Jane',
        last_initial: 'S',
        phone_number: '987-654-3210',
        life_goal: 'Start a business',
        date_to_hit_goal: '2026-06-30',
      };

      mockUpdate.mockReturnValue({
        eq: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: updatedUser, error: null }),
          }),
        }),
      });

      const result = await userService.updateUser(1, updateData);

      expect(result).toEqual(updatedUser);
      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          first_name: 'Jane',
          last_initial: 'S',
          phone_number: '987-654-3210',
          life_goal: 'Start a business',
          date_to_hit_goal: '2026-06-30',
          updated_at: expect.any(String),
        })
      );
    });

    it('should update a user with partial fields', async () => {
      const updateData: UpdateUserRequest = {
        firstName: 'Jane',
      };

      const updatedUser: User = {
        ...existingUser,
        first_name: 'Jane',
      };

      mockUpdate.mockReturnValue({
        eq: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: updatedUser, error: null }),
          }),
        }),
      });

      const result = await userService.updateUser(1, updateData);

      expect(result.first_name).toBe('Jane');
      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          first_name: 'Jane',
          updated_at: expect.any(String),
        })
      );
    });

    it('should throw error when lastInitial is not a single character', async () => {
      const updateData: UpdateUserRequest = {
        lastInitial: 'AB',
      };

      await expect(userService.updateUser(1, updateData)).rejects.toThrow(
        'lastInitial must be a single character'
      );
    });

    it('should throw error when dateToHitGoal has invalid format', async () => {
      const updateData: UpdateUserRequest = {
        dateToHitGoal: '31-12-2025',
      };

      await expect(userService.updateUser(1, updateData)).rejects.toThrow(
        'dateToHitGoal must be in YYYY-MM-DD format'
      );
    });

    it('should throw error when user is not found', async () => {
      const updateData: UpdateUserRequest = {
        firstName: 'Jane',
      };

      mockUpdate.mockReturnValue({
        eq: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: null,
              error: { code: 'PGRST116', message: 'No rows returned' },
            }),
          }),
        }),
      });

      await expect(userService.updateUser(999, updateData)).rejects.toThrow(
        'User with id 999 not found'
      );
    });

    it('should set phone_number to null when phoneNumber is null', async () => {
      const updateData: UpdateUserRequest = {
        phoneNumber: null,
      };

      const updatedUser: User = {
        ...existingUser,
        phone_number: null,
      };

      mockUpdate.mockReturnValue({
        eq: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: updatedUser, error: null }),
          }),
        }),
      });

      await userService.updateUser(1, updateData);

      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({
          phone_number: null,
        })
      );
    });
  });

  describe('deleteUser', () => {
    it('should delete a user successfully', async () => {
      // Mock delete to succeed
      mockDelete.mockReturnValue({
        eq: jest.fn().mockResolvedValue({ error: null }),
      });

      // Mock getUserById to return null after deletion
      mockSelect.mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({
            data: null,
            error: { code: 'PGRST116' },
          }),
        }),
      });

      const result = await userService.deleteUser(1);

      expect(result).toBe(true);
      expect(mockFrom).toHaveBeenCalledWith('users');
      expect(mockDelete).toHaveBeenCalled();
    });

    it('should throw error when Supabase delete fails', async () => {
      mockDelete.mockReturnValue({
        eq: jest.fn().mockResolvedValue({
          error: { message: 'Delete failed' },
        }),
      });

      await expect(userService.deleteUser(1)).rejects.toThrow(
        'Failed to delete user: Delete failed'
      );
    });

    it('should throw error when user still exists after delete', async () => {
      const existingUser: User = {
        id: 1,
        first_name: 'John',
        last_initial: 'D',
        phone_number: '123-456-7890',
        life_goal: 'Become a software engineer',
        date_to_hit_goal: '2025-12-31',
      };

      mockDelete.mockReturnValue({
        eq: jest.fn().mockResolvedValue({ error: null }),
      });

      // Mock getUserById to return user (deletion didn't work)
      mockSelect.mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({
            data: existingUser,
            error: null,
          }),
        }),
      });

      await expect(userService.deleteUser(1)).rejects.toThrow(
        'User with id 1 was not deleted'
      );
    });
  });
});

