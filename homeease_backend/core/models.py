from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    STATUS_CHOICES = [
        ('active', 'Active'),
        ('inactive', 'Inactive'),
        ('suspended', 'Suspended'),
    ]

    phone = models.CharField(max_length=20)
    address = models.TextField()
    newsletter_subscribed = models.BooleanField(default=False)
    email_verified = models.BooleanField(default=False)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')

    def __str__(self):
        return self.email
    
class ServiceCategory(models.Model):
    name= models.CharField(max_length=100, unique =True)
    description= models.TextField(blank=True, null= True)

    def __str__(self):
        return self.name
    
class Service(models.Model):
    category= models.ForeignKey(ServiceCategory, on_delete= models.CASCADE)
    title= models.CharField(max_length= 200)
    description = models.TextField()
    price= models.DecimalField(max_digits= 8, decimal_places=2)
    duration_in_minutes= models.PositiveIntegerField()
    available= models.BooleanField(default= True)

    def __str__(self):
        return self.title
    
class Booking(models.Model):
    STATUS_CHOICES= [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    user= models.ForeignKey(User, on_delete=models.CASCADE, related_name="bookings")
    service= models.ForeignKey(Service, on_delete=models.CASCADE)
    date= models.DateField()
    time= models.TimeField()
    status= models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    technician= models.CharField(max_length=100, blank= True)
    notes= models.TextField(blank= True)
    reschedule_reason= models.TextField(blank= True, null= True)
    rating= models.PositiveSmallIntegerField(null=True, blank=True)
    review= models.TextField(blank=True)

    def __str__(self):
        return f"Bookings #{self.id} for {self.user.username}"
    
class Subscription(models.Model):
    user= models.OneToOneField(User, on_delete=models.CASCADE, related_name="subscription")
    plan_name= models.CharField(max_length=100)
    price= models.DecimalField(max_digits=8, decimal_places=2)
    status= models.CharField(max_length= 20)
    renewal_date= models.DateField()
