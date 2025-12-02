from rest_framework import serializers
from django.contrib.auth.models import User

class UserSerializer(serializers.ModelSerializer):
    sede = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email', 'is_superuser', 'sede']

    def get_sede(self, obj):
        # Usamos hasattr para asegurar que el perfil y la sede existen
        if hasattr(obj, 'profile') and obj.profile.sede:
            return {
                'id': obj.profile.sede.id,
                'nombre': obj.profile.sede.nombre
            }
        return None
