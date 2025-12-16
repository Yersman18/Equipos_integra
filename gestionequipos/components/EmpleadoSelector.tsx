'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/app/context/AuthContext';

interface Usuario {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  cargo?: string;
  area?: string;
}

interface EmpleadoSelectorProps {
  selectedUserId: number | '';
  onSelectUser: (userId: number | '') => void;
  onUserChange: (user: Usuario | null) => void;
}

export function EmpleadoSelector({ selectedUserId, onSelectUser, onUserChange }: EmpleadoSelectorProps) {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredUsuarios, setFilteredUsuarios] = useState<Usuario[]>([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { token, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isAuthLoading) return;

    if (!isAuthenticated) {
      // Handle unauthenticated state, maybe redirect to login or show a message
      return;
    }

    const fetchUsuarios = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/usuarios/`, {
          headers: { 'Authorization': `Token ${token}` },
        });

        if (!response.ok) {
          throw new Error('No se pudieron cargar los usuarios.');
        }

        const data: Usuario[] = await response.json();
        setUsuarios(data);
      } catch (err) {
        console.error("Error fetching users:", err);
        // setError(err.message); // Consider adding local error state if needed
      }
    };

    fetchUsuarios();
  }, [isAuthenticated, isAuthLoading, token]);

  useEffect(() => {
    if (searchTerm) {
      const filtered = usuarios.filter(u =>
        u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.last_name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsuarios(filtered);
    } else {
      setFilteredUsuarios(usuarios);
    }
  }, [searchTerm, usuarios]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const selectedUser = usuarios.find(u => u.id === selectedUserId) || null;
    onUserChange(selectedUser);
    if (selectedUser) {
      setSearchTerm(`${selectedUser.first_name} ${selectedUser.last_name} (${selectedUser.username})`);
    } else {
      setSearchTerm('');
    }
  }, [selectedUserId, usuarios, onUserChange]);

  const handleSelectUser = (user: Usuario) => {
    onSelectUser(user.id);
    setIsDropdownOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <label htmlFor="userSearch" className="block text-sm font-bold text-gray-700">
        👥 Seleccionar Colaborador
      </label>
      <input
        type="text"
        id="userSearch"
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setIsDropdownOpen(true);
          onSelectUser(''); // Clear selected user when searching
          onUserChange(null);
        }}
        onFocus={() => setIsDropdownOpen(true)}
        placeholder="Escribe para buscar un colaborador..."
        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition-all"
      />
      {isDropdownOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {filteredUsuarios.length > 0 ? (
            filteredUsuarios.map(user => (
              <div
                key={user.id}
                onClick={() => handleSelectUser(user)}
                className="px-4 py-2 cursor-pointer hover:bg-gray-100"
              >
                {user.first_name} {user.last_name} ({user.username})
              </div>
            ))
          ) : (
            <div className="px-4 py-2 text-gray-500">
              No se encontraron colaboradores.
            </div>
          )}
        </div>
      )}
    </div>
  );
}