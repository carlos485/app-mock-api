import { z } from 'zod';
import {
  UserSchema,
  CreateUserSchema,
  UpdateUserSchema,
  PublicUserSchema,
  EndpointSchema,
  CreateEndpointSchema,
  UpdateEndpointSchema,
  ToggleEndpointSchema,
  ExampleSchema,
  CreateExampleSchema,
  UpdateExampleSchema,
  ReorderExamplesSchema,
  MatchConditionsSchema,
  ExampleResponseSchema,
  AddToWhitelistSchema,
  RemoveFromWhitelistSchema,
  WhitelistOperationResultSchema,
  WhitelistOperationResponseSchema,
} from '../schemas/index.js';

/**
 * User types
 */
export type User = z.infer<typeof UserSchema>;
export type CreateUser = z.infer<typeof CreateUserSchema>;
export type UpdateUser = z.infer<typeof UpdateUserSchema>;
export type PublicUser = z.infer<typeof PublicUserSchema>;

/**
 * Endpoint types
 */
export type Endpoint = z.infer<typeof EndpointSchema>;
export type CreateEndpoint = z.infer<typeof CreateEndpointSchema>;
export type UpdateEndpoint = z.infer<typeof UpdateEndpointSchema>;
export type ToggleEndpoint = z.infer<typeof ToggleEndpointSchema>;

/**
 * Example types
 */
export type Example = z.infer<typeof ExampleSchema>;
export type CreateExample = z.infer<typeof CreateExampleSchema>;
export type UpdateExample = z.infer<typeof UpdateExampleSchema>;
export type ReorderExamples = z.infer<typeof ReorderExamplesSchema>;
export type MatchConditions = z.infer<typeof MatchConditionsSchema>;
export type ExampleResponse = z.infer<typeof ExampleResponseSchema>;

/**
 * Admin types
 */
export type AddToWhitelist = z.infer<typeof AddToWhitelistSchema>;
export type RemoveFromWhitelist = z.infer<typeof RemoveFromWhitelistSchema>;
export type WhitelistOperationResult = z.infer<typeof WhitelistOperationResultSchema>;
export type WhitelistOperationResponse = z.infer<typeof WhitelistOperationResponseSchema>;
