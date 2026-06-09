import { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { ServerConfig, getServerConfig, saveServerConfig, hasSavedConfig, getServerUrl } from '../config/serverConfig';
import { ServerConfigModal } from '../components/ServerConfigModal';
import { AuthTokenModal } from '../components/AuthTokenModal';

interface ServerConfigContextValue {
  config: ServerConfig;
  serverUrl: string;
  connectionVersion: number;
  openModal(): void;
  openAuthModal(): void;
  saveConfig(config: ServerConfig): void;
  saveToken(token: string): void;
}

const ServerConfigContext = createContext<ServerConfigContextValue>(null!);
export const useServerConfig = () => useContext(ServerConfigContext);

export function ServerConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ServerConfig>(getServerConfig);
  const [serverUrl, setServerUrl] = useState<string>(getServerUrl);
  const [connectionVersion, setConnectionVersion] = useState(0);
  const [modalOpen, setModalOpen] = useState(() => !hasSavedConfig());
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const saveConfig = useCallback((newConfig: ServerConfig) => {
    saveServerConfig(newConfig);
    setConfig({ ...newConfig });
    setServerUrl(`http://${newConfig.host}:${newConfig.port}`);
    setConnectionVersion(v => v + 1);
    setModalOpen(false);
  }, []);

  const saveToken = useCallback((token: string) => {
    setConfig(c => {
      const updated = { ...c, token };
      saveServerConfig(updated);
      return updated;
    });
    setConnectionVersion(v => v + 1);
    setAuthModalOpen(false);
  }, []);

  const openModal = useCallback(() => setModalOpen(true), []);
  const openAuthModal = useCallback(() => setAuthModalOpen(true), []);

  return (
    <ServerConfigContext.Provider value={{ config, serverUrl, connectionVersion, openModal, openAuthModal, saveConfig, saveToken }}>
      {children}
      {modalOpen && (
        <ServerConfigModal
          current={config}
          onSave={saveConfig}
          canClose={hasSavedConfig()}
          onClose={() => setModalOpen(false)}
        />
      )}
      {authModalOpen && (
        <AuthTokenModal
          onSave={saveToken}
          onClose={() => setAuthModalOpen(false)}
        />
      )}
    </ServerConfigContext.Provider>
  );
}
