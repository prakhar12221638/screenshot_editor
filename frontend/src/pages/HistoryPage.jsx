import React, { useEffect, useState } from "react";
import HistoryList from "../components/HistoryList";
import Loader from "../components/Loader";
import { fetchHistory } from "../services/imageService";

const HistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchHistory();
        setHistory(data.histories || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <section className="history-page">
      <div className="panel-headline">
        <h2>Stored Edits</h2>
        <p>Audit-ready timeline of every capture.</p>
      </div>
      {loading ? <Loader /> : <HistoryList items={history} onSelect={() => {}} />}
    </section>
  );
};

export default HistoryPage;
