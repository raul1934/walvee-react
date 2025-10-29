import React, { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { getUserProfile, updateUserProfile } from "@/firebase/api"; // Using the new API service
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Shield, AlertTriangle, Download, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";

const Loader = () => (
  <div className="min-h-screen bg-[#0D0D0D] flex items-center justify-center">
    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent" />
  </div>
);

export default function PrivacySettings() {
  const { user: authUser, loading: authLoading } = useAuth();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [consents, setConsents] = useState({
    consent_location: false,
    consent_demographics: false,
    marketing_opt_in: false,
  });

  useEffect(() => {
    const loadUserData = async () => {
      if (!authUser) return;
      try {
        const data = await getUserProfile(authUser.uid); // Simplified call
        if (data) {
          setUserData(data);
          setConsents({
            consent_location: data.consent_location || false,
            consent_demographics: data.consent_demographics || false,
            marketing_opt_in: data.marketing_opt_in || false,
          });
        }
      } catch (error) {
        console.error("Error loading user data:", error);
      }
    };

    if (!authLoading) {
      loadUserData();
    }
  }, [authUser, authLoading]);

  const handleUpdateConsents = async () => {
    if (!authUser) return;
    setLoading(true);
    try {
      const updateData = {
        ...consents,
        consent_given_at: new Date().toISOString(),
      };
      await updateUserProfile(authUser.uid, updateData); // Simplified call
      alert("Preferências atualizadas com sucesso!");
    } catch (error) {
      console.error("Error updating consents:", error);
      alert("Erro ao atualizar preferências");
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = () => {
    if (!userData) return;
    try {
      const dataStr = JSON.stringify(userData, null, 2);
      const dataBlob = new Blob([dataStr], { type: "application/json" });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `walvee-data-${new Date().toISOString()}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Error exporting data:", error);
      alert("Erro ao exportar dados");
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Tem certeza que deseja excluir sua conta? Esta ação é irreversível.")) return;
    if (!window.confirm("ÚLTIMA CONFIRMAÇÃO: Todos os seus dados serão permanentemente excluídos.")) return;
    alert("Para excluir sua conta, entre em contato com suporte@walvee.com");
  };

  if (authLoading || !userData) {
    return <Loader />;
  }

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-white p-6">
      <div className="max-w-3xl mx-auto">
        <Link to="/" className="text-blue-400 hover:underline mb-6 inline-block">← Voltar</Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Privacidade e Dados</h1>
          <p className="text-gray-400">Gerencie suas permissões e dados pessoais</p>
        </div>

        {/* Consent Management */}
        <div className="bg-[#1A1B23] rounded-2xl p-6 border border-[#2A2B35] mb-6">
          <div className="flex items-center gap-3 mb-6"><Shield className="w-6 h-6 text-blue-500" /><h2 className="text-xl font-bold">Consentimentos</h2></div>
          <div className="space-y-4">
            {/* Checkbox items */}
            <div className="flex items-start gap-3 p-4 bg-[#0D0D0D] rounded-lg">
              <Checkbox id="consent_location" checked={consents.consent_location} onCheckedChange={(c) => setConsents({...consents, consent_location: !!c})} />
              <div>
                <label htmlFor="consent_location" className="font-medium cursor-pointer">Localização</label>
                <p className="text-sm text-gray-400">Permite sugerir roteiros relevantes.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-[#0D0D0D] rounded-lg">
              <Checkbox id="consent_demographics" checked={consents.consent_demographics} onCheckedChange={(c) => setConsents({...consents, consent_demographics: !!c})} />
              <div>
                <label htmlFor="consent_demographics" className="font-medium cursor-pointer">Dados Demográficos</label>
                <p className="text-sm text-gray-400">Ajuda a personalizar recomendações.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-[#0D0D0D] rounded-lg">
              <Checkbox id="marketing_opt_in" checked={consents.marketing_opt_in} onCheckedChange={(c) => setConsents({...consents, marketing_opt_in: !!c})} />
              <div>
                <label htmlFor="marketing_opt_in" className="font-medium cursor-pointer">Comunicações de Marketing</label>
                <p className="text-sm text-gray-400">Receber dicas, promoções e novidades.</p>
              </div>
            </div>
          </div>
          <Button onClick={handleUpdateConsents} className="w-full mt-6 bg-blue-600 hover:bg-blue-700" disabled={loading}>{loading ? "Salvando..." : "Salvar Preferências"}</Button>
        </div>

        {/* Data Management */}
        <div className="bg-[#1A1B23] rounded-2xl p-6 border border-[#2A2B35] mb-6">
          <h2 className="text-xl font-bold mb-4">Seus Dados</h2>
          <Button onClick={handleExportData} variant="outline" className="w-full justify-start"><Download className="w-5 h-5 mr-3" />Exportar meus dados</Button>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-950/20 border-2 border-red-500/30 rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-4"><AlertTriangle className="w-6 h-6 text-red-500" /><h2 className="text-xl font-bold text-red-400">Zona de Perigo</h2></div>
          <p className="text-sm text-gray-400 mb-4">A exclusão da conta é permanente e todos os seus dados serão perdidos.</p>
          <Button onClick={handleDeleteAccount} variant="destructive" className="w-full bg-red-600 hover:bg-red-700"><Trash2 className="w-5 h-5 mr-2" />Excluir minha conta</Button>
        </div>
      </div>
    </div>
  );
}
