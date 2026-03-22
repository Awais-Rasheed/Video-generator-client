// /components/SyncUser.jsx
import { useEffect } from 'react';
import { useAuth0 } from '@auth0/auth0-react';
import axios from 'axios';

const SyncUser = () => {
  const { isAuthenticated, getAccessTokenSilently } = useAuth0();

  useEffect(() => {
    const syncUser = async () => {
        try {
      const token = await getAccessTokenSilently({
        audience: 'https://video-generator-api',
        scope: 'openid profile email'
      });
      await axios.post('http://localhost:5000/api/user/sync-auth0', {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
    } catch (err) {
        console.error('Sync failed:', err.response?.data || err.message);
      }
    };

    if (isAuthenticated) {
      syncUser();
    }
  }, [isAuthenticated]);

  return null;
};

export default SyncUser;
