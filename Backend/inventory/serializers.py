from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Sede, Equipo, Mantenimiento, Periferico, Licencia, Pasisalvo
from .models import HistorialPeriferico # Asegúrate de importar el nuevo modelo
from usuarios.serializers import UserSerializer # Importar UserSerializer


class SedeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Sede
        fields = '__all__'

class EquipoSerializer(serializers.ModelSerializer):
    # Usar un serializador anidado para mostrar la información completa del usuario (solo lectura).
    usuario_asignado = UserSerializer(read_only=True, allow_null=True)
    # Campo para aceptar el ID del usuario al crear/actualizar un equipo (solo escritura).
    usuario_asignado_id = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        source='usuario_asignado',
        write_only=True,
        required=False,
        allow_null=True
    )
    
    # Campo para mostrar el nombre de la sede (solo lectura).
    sede_nombre = serializers.CharField(source='sede.nombre', read_only=True)

    class Meta:
        model = Equipo
        fields = [
            'id', 'nombre', 'marca', 'modelo', 'serial', 'ram', 'rom',
            'estado_tecnico', 'estado_disponibilidad', 'sede', 'sede_nombre',
            'usuario_asignado', 'usuario_asignado_id',
            'fecha_entrega_a_colaborador', 'fecha_recibido_satisfaccion',
            'responsable_entrega', 'nombre_jefe', 'cargo_jefe', 
            'firma_recibido_usuario', 'firma_recibido_jefe', 'firma_compromiso',
            'fecha_ultimo_mantenimiento', 'fecha_proximo_mantenimiento',
            'notas'
        ]
        read_only_fields = ['sede_nombre']

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        # El 'usuario_asignado' ya viene serializado por UserSerializer, no se necesita lógica extra aquí.
        return representation


class MantenimientoSerializer(serializers.ModelSerializer):
    equipo_asociado_nombre = serializers.CharField(source='equipo_asociado.nombre', read_only=True)
    usuario_responsable_username = serializers.CharField(source='usuario_responsable.username', read_only=True, allow_null=True)
    sede_nombre = serializers.CharField(source='sede.nombre', read_only=True, allow_null=True)

    class Meta:
        model = Mantenimiento
        fields = [
            'id',
            'equipo_asociado',
            'equipo_asociado_nombre',
            'tipo_mantenimiento',
            'usuario_responsable',
            'usuario_responsable_username',
            'fecha_inicio',
            'fecha_finalizacion',
            'estado_mantenimiento',
            'descripcion_problema',
            'acciones_realizadas',
            'repuestos_utilizados',
            'sede',
            'sede_nombre',
            'notas',
            'evidencia',
        ]
        read_only_fields = ['equipo_asociado_nombre', 'usuario_responsable_username', 'sede_nombre']


class PerifericoSerializer(serializers.ModelSerializer):
    usuario_asignado_username = serializers.CharField(source='usuario_asignado.username', read_only=True, allow_null=True)
    equipo_asociado_serial = serializers.CharField(source='equipo_asociado.serial', read_only=True, allow_null=True)

    class Meta:
        model = Periferico
        fields = [
            'id', 'nombre', 'tipo', 'estado_tecnico', 'estado_disponibilidad',
            'usuario_asignado', 'usuario_asignado_username', 'equipo_asociado',
            'equipo_asociado_serial', 'fecha_entrega', 'notas'
        ]
        read_only_fields = ['usuario_asignado_username', 'equipo_asociado_serial']

class LicenciaSerializer(serializers.ModelSerializer):
    equipo_asociado_serial = serializers.CharField(source='equipo_asociado.serial', read_only=True)

    class Meta:
        model = Licencia
        fields = [
            'id', 'equipo_asociado', 'equipo_asociado_serial', 'tipo_licencia',
            'tipo_activacion', 'clave', 'fecha_instalacion', 'estado', 'notas'
        ]
        read_only_fields = ['equipo_asociado_serial']

class PasisalvoSerializer(serializers.ModelSerializer):
    colaborador_username = serializers.CharField(source='colaborador.username', read_only=True)
    generado_por_username = serializers.CharField(source='generado_por.username', read_only=True, allow_null=True)

    class Meta:
        model = Pasisalvo
        fields = '__all__'
        read_only_fields = ['fecha_generacion', 'estado', 'detalles_pendientes', 'colaborador_username', 'generado_por_username']

class HistorialPerifericoSerializer(serializers.ModelSerializer):
    periferico = serializers.StringRelatedField()
    usuario_asignado = serializers.StringRelatedField()
    class Meta:
        model = HistorialPeriferico
        fields = '__all__'