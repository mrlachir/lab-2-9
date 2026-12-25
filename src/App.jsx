import { useCallback, useEffect, useState } from 'react';
import api from './api';

const emptyCompte = { solde: '', dateCreation: '', type: 'COURANT' };

export default function App() {
  const [comptes, setComptes] = useState([]);
  const [form, setForm] = useState(emptyCompte);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadComptes = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/comptes');
      setComptes(response.data);
    } catch {
      setError('Impossible de charger les comptes. Vérifiez que le service bancaire est démarré.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadComptes();
  }, [loadComptes]);

  function changeField(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
  }

  async function createCompte(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    const solde = Number(form.solde);
    if (form.solde === '' || !Number.isFinite(solde) || solde < 0) {
      setError('Le solde doit être un nombre positif ou nul.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/comptes', { ...form, solde });
      setForm(emptyCompte);
      setMessage('Compte créé avec succès.');
      await loadComptes();
    } catch {
      setError('Impossible de créer le compte. Vérifiez les données et le service bancaire.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="container py-5">
      <h1 className="mb-4">Gestion des comptes</h1>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
      {message && <div className="alert alert-success" role="status">{message}</div>}
      <section className="card mb-4">
        <div className="card-body">
          <h2 className="h4 mb-3">Créer un compte</h2>
          <form onSubmit={createCompte} className="row g-3">
            <div className="col-md-4">
              <label className="form-label" htmlFor="solde">Solde</label>
              <input className="form-control" id="solde" name="solde" type="number"
                min="0" step="0.01" value={form.solde} onChange={changeField} required />
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="dateCreation">Date de création</label>
              <input className="form-control" id="dateCreation" name="dateCreation" type="date"
                value={form.dateCreation} onChange={changeField} required />
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="type">Type</label>
              <select className="form-select" id="type" name="type" value={form.type} onChange={changeField}>
                <option value="COURANT">Courant</option>
                <option value="EPARGNE">Épargne</option>
              </select>
            </div>
            <div className="col-12">
              <button className="btn btn-primary" disabled={saving} type="submit">
                {saving ? 'Création…' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      </section>
      <section>
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 mb-0">Liste des comptes</h2>
          <button className="btn btn-outline-primary" onClick={loadComptes} disabled={loading}>
            Actualiser
          </button>
        </div>
        {loading ? <p role="status">Chargement…</p> : comptes.length === 0 ? (
          <p>Aucun compte à afficher.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped">
              <thead><tr><th>ID</th><th>Solde</th><th>Date de création</th><th>Type</th></tr></thead>
              <tbody>
                {comptes.map(compte => (
                  <tr key={compte.id}>
                    <td>{compte.id}</td>
                    <td>{Number(compte.solde).toFixed(2)}</td>
                    <td>{compte.dateCreation}</td>
                    <td>{compte.type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
