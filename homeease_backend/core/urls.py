from django.urls import path, include 
from rest_framework import routers
from .views import UserViewSet, ServiceCategoryViewSet, ServiceViewSet, BookingViewSet, SubscriptionViewSet
from .views import register_user
from rest_framework.authtoken.views import obtain_auth_token
from .views import CustomAuthToken

router = routers.DefaultRouter()
router.register(r'users', UserViewSet)
router.register(r'service-categories', ServiceCategoryViewSet)
router.register(r'services', ServiceViewSet)
router.register(r'bookings', BookingViewSet)
router.register(r'subscriptions', SubscriptionViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
    path('register/', register_user),
    path('login/', obtain_auth_token),
    path('api/login/', CustomAuthToken.as_view(), name='api-login'),
]