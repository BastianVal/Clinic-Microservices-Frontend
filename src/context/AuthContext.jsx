import { createContext, useState, useEffect } from 'react'

export const AuthContext = createContext();

export const AuthProvider = ({children}) => {
    const[user, setUser] = useState(null);
    const[loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('jwt_token');
        const role = localStorage.getItem('user_role');
        const profileId = localStorage.getItem('profile_id')
        
        if(token && role){
            setUser({ token, role, profileId });
        }
        setLoading(false);
    }, []);

    const login = (token, role, profileId) => {
        localStorage.setItem('jwt_token', token);
        localStorage.setItem('user_role', role);
        localStorage.setItem('profile_id', profileId);
        setUser({ token, role, profileId });
    };

    const logout = () => {
        localStorage.removeItem('jwt_token');
        localStorage.removeItem('user_role');
        localStorage.removeItem('profile_id');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};
