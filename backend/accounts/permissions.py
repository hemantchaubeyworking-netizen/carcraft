from rest_framework import permissions

def check_admin_dealer(user):
    if not user or not user.is_authenticated:
        return False
    if hasattr(user, 'is_admin_dealer') and callable(user.is_admin_dealer):
        return user.is_admin_dealer()
    return getattr(user, 'role', '') in ['admin_dealer', 'ADMIN_DEALER', 'DEALER', 'ADMIN'] or user.is_staff or user.is_superuser

class IsAdminDealer(permissions.BasePermission):
    """
    Allows access only to unified Admin/Dealer users.
    """
    def has_permission(self, request, view):
        return check_admin_dealer(request.user)

class IsAdminDealerOrReadOnly(permissions.BasePermission):
    """
    Read-only for public, write permissions restricted to Admin/Dealer.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return check_admin_dealer(request.user)

# Backward compatibility aliases
IsAdminOrDealer = IsAdminDealer
IsAdminOrReadOnly = IsAdminDealerOrReadOnly

class IsCustomer(permissions.BasePermission):
    """
    Allows access only to authenticated customer users.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            getattr(request.user, 'role', '').lower() == 'customer'
        )

class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Object-level permission allowing owners or admin/dealers to access or edit an object.
    """
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if check_admin_dealer(request.user):
            return True
        if hasattr(obj, 'email') and hasattr(obj, 'role'):
            return obj == request.user
        if hasattr(obj, 'customer'):
            return obj.customer == request.user
        if hasattr(obj, 'user'):
            return obj.user == request.user
        return False
