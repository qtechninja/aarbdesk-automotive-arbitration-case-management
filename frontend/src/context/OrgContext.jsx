import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api';

const OrgContext = createContext(null);

export function OrgProvider({ children }) {
  const [orgs, setOrgs] = useState([]);
  const [currentOrg, setCurrentOrg] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get('/orgs').then(res => {
      setOrgs(res.data);
      const savedId = parseInt(localStorage.getItem('orgId')) || res.data[0]?.id;
      const org = res.data.find(o => o.id === savedId) || res.data[0];
      if (org) switchOrg(org, res.data);
    }).catch(console.error);
  }, []);

  function switchOrg(org, orgList) {
    const list = orgList || orgs;
    setCurrentOrg(org);
    localStorage.setItem('orgId', org.id);
    api.get(`/orgs/${org.id}/users`).then(res => {
      setUsers(res.data);
      const savedUserId = parseInt(localStorage.getItem(`userId_${org.id}`));
      const user = res.data.find(u => u.id === savedUserId) || res.data[0];
      setCurrentUser(user || null);
    }).catch(console.error);
  }

  function switchUser(user) {
    setCurrentUser(user);
    if (currentOrg) localStorage.setItem(`userId_${currentOrg.id}`, user.id);
  }

  return (
    <OrgContext.Provider value={{ orgs, currentOrg, currentUser, users, switchOrg: (org) => switchOrg(org), switchUser }}>
      {children}
    </OrgContext.Provider>
  );
}

export function useOrg() {
  return useContext(OrgContext);
}
