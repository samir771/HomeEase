from django.contrib import admin
from .models import User, ServiceCategory, Service, Booking, Subscription

admin.site.register(User)
admin.site.register(ServiceCategory)
admin.site.register(Service)
admin.site.register(Booking)
admin.site.register(Subscription)
