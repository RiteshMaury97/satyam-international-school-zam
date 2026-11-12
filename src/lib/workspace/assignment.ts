export type AssigneeCandidate = {
  uid: string;
  active: boolean;
  permissions: readonly string[];
};

export function isEligibleAssignee(
  users: readonly AssigneeCandidate[],
  uid: string,
  moduleViewPermission: string,
) {
  return users.some(
    (user) =>
      user.uid === uid &&
      user.active &&
      user.permissions.includes(moduleViewPermission),
  );
}

export function hasModuleEditPermission(
  permissions: readonly string[],
  permissionBase: string,
) {
  return [
    `${permissionBase}.edit`,
    `${permissionBase}.edit.own`,
    `${permissionBase}.edit.all`,
  ].some((permission) => permissions.includes(permission));
}
