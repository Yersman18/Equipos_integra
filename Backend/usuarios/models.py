# usuarios/models.py
from django.db import models
from django.contrib.auth.models import User
from inventory.models import Sede
from django.db.models.signals import post_save
from django.dispatch import receiver

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    sede = models.ForeignKey(Sede, on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f'{self.user.username} Profile'

# Señal para crear o actualizar el UserProfile automáticamente
@receiver(post_save, sender=User)
def create_or_update_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.create(user=instance)
    # Para usuarios existentes, nos aseguramos que el perfil se guarde.
    instance.profile.save()
