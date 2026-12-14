import React, { createContext, useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import { supabase } from '../lib/supabase'

export const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
    const [session, setSession] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let active = true

        supabase.auth.getSession().then(({ data }) => {
            if (!active) return
            setSession(data.session ?? null)
            setLoading(false)
        })

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
            setSession(newSession)
            setLoading(false)
        })

        return () => {
            active = false
            subscription.unsubscribe()
        }
    }, [])

    const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password })

    const signOut = () => supabase.auth.signOut()

    const value = {
        session,
        user: session?.user ?? null,
        loading,
        signIn,
        signOut,
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

AuthProvider.propTypes = {
    children: PropTypes.node.isRequired,
}
