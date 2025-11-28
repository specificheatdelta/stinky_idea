import express, { Request, Response } from 'express';
import { UserService } from '../services/userService';
import { CreateUserRequest, UpdateUserRequest } from '../types/user';

const router = express.Router();
const userService = new UserService();

/**
 * POST /api/users
 * Create a new user
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const userData: CreateUserRequest = req.body;
    const user = await userService.createUser(userData);
    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to create user',
    });
  }
});

/**
 * GET /api/users/:id
 * Get a user by ID
 */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID. Must be a number.',
      });
    }

    const user = await userService.getUserById(id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: `User with id ${id} not found`,
      });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get user',
    });
  }
});

/**
 * PUT /api/users/:id
 * Update a user by ID
 */
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID. Must be a number.',
      });
    }

    const userData: UpdateUserRequest = req.body;
    const user = await userService.updateUser(id, userData);
    
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    const statusCode = error.message.includes('not found') ? 404 : 400;
    res.status(statusCode).json({
      success: false,
      error: error.message || 'Failed to update user',
    });
  }
});

/**
 * DELETE /api/users/:id
 * Delete a user by ID
 */
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10);
    
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID. Must be a number.',
      });
    }

    await userService.deleteUser(id);
    
    res.status(200).json({
      success: true,
      message: `User with id ${id} deleted successfully`,
    });
  } catch (error: any) {
    const statusCode = error.message.includes('not found') ? 404 : 500;
    res.status(statusCode).json({
      success: false,
      error: error.message || 'Failed to delete user',
    });
  }
});

export default router;


