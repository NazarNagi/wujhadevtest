/**
 * Access Control Matrix
 * Defines permissions for different actors in the system
 */

export type Actor = 'guest' | 'tourist' | 'guide' | 'admin';
export type Permission = boolean | 'own'; // 'own' means only own resources

export interface AccessRule {
  guest: Permission;
  tourist: Permission;
  guide: Permission;
  admin: Permission;
}

/**
 * Access control matrix defining permissions for each action by actor type
 */
export const ACCESS_MATRIX: Record<string, AccessRule> = {
  // Trip Discovery
  'trip:search':           { guest: true,  tourist: true,  guide: true,  admin: true  },
  'trip:view_published':   { guest: true,  tourist: true,  guide: true,  admin: true  },
  'trip:view_draft':       { guest: false, tourist: false, guide: 'own', admin: true  },
  
  // Booking
  'booking:create_guest':  { guest: true,  tourist: false, guide: false, admin: false },
  'booking:create':        { guest: false, tourist: true,  guide: false, admin: false },
  'booking:lookup':        { guest: true,  tourist: true,  guide: true,  admin: true  },
  'booking:view_own':      { guest: false, tourist: 'own', guide: 'own', admin: true  },
  'booking:cancel_own':    { guest: false, tourist: 'own', guide: 'own', admin: false },
  'booking:confirm':       { guest: false, tourist: false, guide: 'own', admin: false },
  'booking:reject':        { guest: false, tourist: false, guide: 'own', admin: false },
  'booking:complete':      { guest: false, tourist: false, guide: 'own', admin: false },
  
  // Custom Guide Booking
  'custom_booking:create': { guest: false, tourist: true,  guide: false, admin: false },
  'custom_booking:accept': { guest: false, tourist: false, guide: 'own', admin: false },
  'custom_booking:reject': { guest: false, tourist: false, guide: 'own', admin: false },
  
  // Payment
  'payment:process':       { guest: true,  tourist: true,  guide: false, admin: false },
  'payment:save_method':   { guest: false, tourist: true,  guide: true,  admin: false },
  'payment:view_methods':  { guest: false, tourist: 'own', guide: 'own', admin: false },
  
  // Invoice & Ticket
  'invoice:view':          { guest: true,  tourist: 'own', guide: false, admin: true  },
  'invoice:lookup':        { guest: true,  tourist: true,  guide: true,  admin: true  },
  'ticket:view':           { guest: true,  tourist: 'own', guide: false, admin: true  },
  'ticket:lookup':         { guest: true,  tourist: true,  guide: true,  admin: true  },
  'ticket:validate':       { guest: false, tourist: false, guide: true,  admin: true  },
  
  // Guide Trip Management
  'trip:create':           { guest: false, tourist: false, guide: true,  admin: false },
  'trip:update':           { guest: false, tourist: false, guide: 'own', admin: false },
  'trip:delete':           { guest: false, tourist: false, guide: 'own', admin: false },
  'trip:publish':          { guest: false, tourist: false, guide: 'own', admin: false },
  'trip:unpublish':        { guest: false, tourist: false, guide: 'own', admin: false },
  
  // Earnings & Payouts (Guide Only)
  'earnings:view':         { guest: false, tourist: false, guide: 'own', admin: true  },
  'earnings:history':      { guest: false, tourist: false, guide: 'own', admin: true  },
  'withdrawal:request':    { guest: false, tourist: false, guide: true,  admin: false },
  'withdrawal:cancel':     { guest: false, tourist: false, guide: 'own', admin: false },
  'bank_account:add':      { guest: false, tourist: false, guide: true,  admin: false },
  'bank_account:view':     { guest: false, tourist: false, guide: 'own', admin: true  },
  'bank_account:delete':   { guest: false, tourist: false, guide: 'own', admin: false },
  
  // Reviews
  'review:create':         { guest: false, tourist: true,  guide: false, admin: false },
  'review:update':         { guest: false, tourist: 'own', guide: false, admin: false },
  'review:delete':         { guest: false, tourist: 'own', guide: false, admin: true  },
  'review:respond':        { guest: false, tourist: false, guide: 'own', admin: false },
  'review:view_public':    { guest: true,  tourist: true,  guide: true,  admin: true  },
  
  // Profile
  'profile:view_public':   { guest: true,  tourist: true,  guide: true,  admin: true  },
  'profile:view_own':      { guest: false, tourist: 'own', guide: 'own', admin: true  },
  'profile:update':        { guest: false, tourist: 'own', guide: 'own', admin: false },
  
  // Wishlist (Tourist Only)
  'wishlist:add':          { guest: false, tourist: true,  guide: false, admin: false },
  'wishlist:remove':       { guest: false, tourist: true,  guide: false, admin: false },
  'wishlist:view':         { guest: false, tourist: 'own', guide: false, admin: false },
  
  // Notifications
  'notification:view':     { guest: false, tourist: 'own', guide: 'own', admin: true  },
  'notification:update':   { guest: false, tourist: 'own', guide: 'own', admin: true  },
  
  // Availability (Guide Only)
  'availability:set':      { guest: false, tourist: false, guide: 'own', admin: false },
  'availability:view':     { guest: true,  tourist: true,  guide: true,  admin: true  },
  
  // Dashboard
  'dashboard:tourist':     { guest: false, tourist: true,  guide: false, admin: true  },
  'dashboard:guide':       { guest: false, tourist: false, guide: true,  admin: true  },
  
  // Admin Authentication
  'admin:login':                    { guest: false, tourist: false, guide: false, admin: true },
  
  // Admin Guide Management
  'admin:view_guide_applications':  { guest: false, tourist: false, guide: false, admin: true },
  'admin:approve_guide':            { guest: false, tourist: false, guide: false, admin: true },
  'admin:reject_guide':             { guest: false, tourist: false, guide: false, admin: true },
  'admin:request_documents':        { guest: false, tourist: false, guide: false, admin: true },
  
  // Admin Audit
  'admin:view_audit_logs':          { guest: false, tourist: false, guide: false, admin: true },
  'admin:trigger_auto_approval':    { guest: false, tourist: false, guide: false, admin: true },
  
  // Admin Withdrawal Management
  'admin:view_withdrawals':         { guest: false, tourist: false, guide: false, admin: true },
  'admin:approve_withdrawal':       { guest: false, tourist: false, guide: false, admin: true },
  'admin:reject_withdrawal':        { guest: false, tourist: false, guide: false, admin: true },
  'admin:process_withdrawal':       { guest: false, tourist: false, guide: false, admin: true },
  'admin:complete_withdrawal':      { guest: false, tourist: false, guide: false, admin: true },

  // Tourist Management (admin only)
  'admin:view_tourists':            { guest: false, tourist: false, guide: false, admin: true },
  'admin:view_tourist_details':     { guest: false, tourist: false, guide: false, admin: true },
  'admin:suspend_tourist':          { guest: false, tourist: false, guide: false, admin: true },
  'admin:reactivate_tourist':       { guest: false, tourist: false, guide: false, admin: true },
  'admin:delete_tourist':           { guest: false, tourist: false, guide: false, admin: true },

  // Guide Management (admin only)
  'admin:view_all_guides':          { guest: false, tourist: false, guide: false, admin: true },
  'admin:view_guide_details':       { guest: false, tourist: false, guide: false, admin: true },
  'admin:suspend_guide':            { guest: false, tourist: false, guide: false, admin: true },
  'admin:reactivate_guide':         { guest: false, tourist: false, guide: false, admin: true },
  'admin:delete_guide':             { guest: false, tourist: false, guide: false, admin: true },

  // Trip Management (admin only)
  'admin:view_all_trips':           { guest: false, tourist: false, guide: false, admin: true },
  'admin:view_trip_details':        { guest: false, tourist: false, guide: false, admin: true },
  'admin:suspend_trip':             { guest: false, tourist: false, guide: false, admin: true },
  'admin:reactivate_trip':          { guest: false, tourist: false, guide: false, admin: true },
  'admin:delete_trip':              { guest: false, tourist: false, guide: false, admin: true },
  'admin:feature_trip':             { guest: false, tourist: false, guide: false, admin: true },
  'admin:unfeature_trip':           { guest: false, tourist: false, guide: false, admin: true },

  // Booking Management (admin only)
  'admin:view_all_bookings':        { guest: false, tourist: false, guide: false, admin: true },
  'admin:view_booking_details':     { guest: false, tourist: false, guide: false, admin: true },
  'admin:cancel_booking':           { guest: false, tourist: false, guide: false, admin: true },
  'admin:process_refund':           { guest: false, tourist: false, guide: false, admin: true },

  // Review Moderation (admin only)
  'admin:view_all_reviews':         { guest: false, tourist: false, guide: false, admin: true },
  'admin:view_reported_reviews':    { guest: false, tourist: false, guide: false, admin: true },
  'admin:hide_review':              { guest: false, tourist: false, guide: false, admin: true },
  'admin:unhide_review':            { guest: false, tourist: false, guide: false, admin: true },
  'admin:delete_review':            { guest: false, tourist: false, guide: false, admin: true },
  'admin:dismiss_review_report':    { guest: false, tourist: false, guide: false, admin: true },

  // Admin Dashboard & Analytics
  'admin:view_dashboard':           { guest: false, tourist: false, guide: false, admin: true },
  'admin:view_revenue_analytics':   { guest: false, tourist: false, guide: false, admin: true },
  'admin:view_booking_analytics':   { guest: false, tourist: false, guide: false, admin: true },
  'admin:view_user_analytics':      { guest: false, tourist: false, guide: false, admin: true },
  'admin:view_guide_analytics':     { guest: false, tourist: false, guide: false, admin: true },
  'admin:view_trip_analytics':      { guest: false, tourist: false, guide: false, admin: true },
  'admin:view_financial_analytics': { guest: false, tourist: false, guide: false, admin: true },
  'admin:export_reports':           { guest: false, tourist: false, guide: false, admin: true },
};

/**
 * Check if an actor has permission for an action
 * @param actor - The type of actor (guest, tourist, guide)
 * @param action - The action to check permission for
 * @param resourceOwnerId - The ID of the resource owner (for 'own' permissions)
 * @param actorId - The ID of the actor performing the action
 * @returns true if the actor has permission, false otherwise
 */
export function hasPermission(
  actor: Actor,
  action: string,
  resourceOwnerId?: string,
  actorId?: string
): boolean {
  const rule = ACCESS_MATRIX[action];
  if (!rule) return false;
  
  const permission = rule[actor];
  
  if (permission === true) return true;
  if (permission === false) return false;
  if (permission === 'own') {
    return resourceOwnerId !== undefined && actorId !== undefined && resourceOwnerId === actorId;
  }
  
  return false;
}

/**
 * Get all permissions for an actor
 * @param actor - The type of actor
 * @returns Array of action names the actor has access to
 */
export function getActorPermissions(actor: Actor): string[] {
  return Object.entries(ACCESS_MATRIX)
    .filter(([_, rule]) => rule[actor] === true || rule[actor] === 'own')
    .map(([action]) => action);
}

/**
 * Get all actions where actor can only access own resources
 * @param actor - The type of actor
 * @returns Array of action names with 'own' permission
 */
export function getOwnResourceActions(actor: Actor): string[] {
  return Object.entries(ACCESS_MATRIX)
    .filter(([_, rule]) => rule[actor] === 'own')
    .map(([action]) => action);
}

/**
 * Get all actions with public access (all actors allowed)
 * @returns Array of action names with public access
 */
export function getPublicActions(): string[] {
  return Object.entries(ACCESS_MATRIX)
    .filter(([_, rule]) => rule.guest === true && rule.tourist === true && rule.guide === true)
    .map(([action]) => action);
}

/**
 * Check if an action requires authentication
 * @param action - The action to check
 * @returns true if authentication is required
 */
export function requiresAuth(action: string): boolean {
  const rule = ACCESS_MATRIX[action];
  if (!rule) return true; // Default to requiring auth for unknown actions
  return rule.guest === false;
}

/**
 * Check if an action requires ownership verification
 * @param actor - The type of actor
 * @param action - The action to check
 * @returns true if ownership must be verified
 */
export function requiresOwnership(actor: Actor, action: string): boolean {
  const rule = ACCESS_MATRIX[action];
  if (!rule) return false;
  return rule[actor] === 'own';
}
