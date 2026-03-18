export const API_ENDPOINTS = {
    auth:{
        register: 'auth/register',
        checkEmail: 'auth/check-email'
    },
    common:{
        roles: 'common/roles'
    },
    //future endpoints can be added here
    otp:{
        send: 'common/send-otp',
        verify: 'common/verify-otp',
        resend: 'common/resend-otp'
    },
    users:{
        list: 'common/users',
        detail: (id: number) => `common/users/${id}`
    }
} as const;