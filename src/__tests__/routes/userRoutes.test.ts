import request from 'supertest';
import express from 'express';
import { UserService } from '../../services/userService';
import { User } from '../../types/user';

// Mock the UserService before importing routes
jest.mock('../../services/userService');

const mockUserService = {
  createUser: jest.fn(),
  getUserById: jest.fn(),
  updateUser: jest.fn(),
  deleteUser: jest.fn(),
};

// Mock the module to return our mock instance
(UserService as jest.MockedClass<typeof UserService>).mockImplementation(() => mockUserService as any);

// Import routes after mocking
import userRoutes from '../../routes/userRoutes';

const app = express();
app.use(express.json());
app.use('/api/users', userRoutes);

describe('User Routes', () => {
  const mockUser: User = {
    id: 1,
    first_name: 'John',
    last_initial: 'D',
    phone_number: '123-456-7890',
    life_goal: 'Become a software engineer',
    date_to_hit_goal: '2025-12-31',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /api/users', () => {
    it('should create a user successfully', async () => {
      const userData = {
        firstName: 'John',
        lastInitial: 'D',
        phoneNumber: '123-456-7890',
        lifeGoal: 'Become a software engineer',
        dateToHitGoal: '2025-12-31',
      };

      mockUserService.createUser.mockResolvedValue(mockUser);

      const response = await request(app)
        .post('/api/users')
        .send(userData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockUser);
      expect(mockUserService.createUser).toHaveBeenCalledWith(userData);
    });

    it('should return 400 when validation fails', async () => {
      const invalidData = {
        firstName: 'John',
        // Missing required fields
      };

      mockUserService.createUser.mockRejectedValue(new Error('Missing required fields'));

      const response = await request(app)
        .post('/api/users')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Missing required fields');
    });
  });

  describe('GET /api/users/:id', () => {
    it('should get a user successfully', async () => {
      mockUserService.getUserById.mockResolvedValue(mockUser);

      const response = await request(app)
        .get('/api/users/1')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(mockUser);
      expect(mockUserService.getUserById).toHaveBeenCalledWith(1);
    });

    it('should return 404 when user is not found', async () => {
      mockUserService.getUserById.mockResolvedValue(null);

      const response = await request(app)
        .get('/api/users/999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });

    it('should return 400 when id is not a number', async () => {
      const response = await request(app)
        .get('/api/users/abc')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid user ID');
    });

    it('should return 500 when service throws an error', async () => {
      mockUserService.getUserById.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .get('/api/users/1')
        .expect(500);

      expect(response.body.success).toBe(false);
    });
  });

  describe('PUT /api/users/:id', () => {
    it('should update a user successfully', async () => {
      const updateData = {
        firstName: 'Jane',
        lifeGoal: 'Start a business',
      };

      const updatedUser: User = {
        ...mockUser,
        first_name: 'Jane',
        life_goal: 'Start a business',
      };

      mockUserService.updateUser.mockResolvedValue(updatedUser);

      const response = await request(app)
        .put('/api/users/1')
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(updatedUser);
      expect(mockUserService.updateUser).toHaveBeenCalledWith(1, updateData);
    });

    it('should return 404 when user is not found', async () => {
      const updateData = {
        firstName: 'Jane',
      };

      mockUserService.updateUser.mockRejectedValue(new Error('User with id 999 not found'));

      const response = await request(app)
        .put('/api/users/999')
        .send(updateData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });

    it('should return 400 when id is not a number', async () => {
      const response = await request(app)
        .put('/api/users/abc')
        .send({ firstName: 'Jane' })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid user ID');
    });

    it('should return 400 when validation fails', async () => {
      const invalidData = {
        lastInitial: 'AB', // Invalid: must be single character
      };

      mockUserService.updateUser.mockRejectedValue(new Error('lastInitial must be a single character'));

      const response = await request(app)
        .put('/api/users/1')
        .send(invalidData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('lastInitial');
    });
  });

  describe('DELETE /api/users/:id', () => {
    it('should delete a user successfully', async () => {
      mockUserService.deleteUser.mockResolvedValue(true);

      const response = await request(app)
        .delete('/api/users/1')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain('deleted successfully');
      expect(mockUserService.deleteUser).toHaveBeenCalledWith(1);
    });

    it('should return 404 when user is not found', async () => {
      mockUserService.deleteUser.mockRejectedValue(new Error('User with id 999 not found'));

      const response = await request(app)
        .delete('/api/users/999')
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('not found');
    });

    it('should return 400 when id is not a number', async () => {
      const response = await request(app)
        .delete('/api/users/abc')
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Invalid user ID');
    });

    it('should return 500 when service throws an error', async () => {
      mockUserService.deleteUser.mockRejectedValue(new Error('Database error'));

      const response = await request(app)
        .delete('/api/users/1')
        .expect(500);

      expect(response.body.success).toBe(false);
    });
  });
});

