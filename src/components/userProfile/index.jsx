import { useState } from "react";
import styles from "./styles.module.css";

const API_BASE = "https://699eb2fe78dda56d396b07d3.mockapi.io";
const RESOURCE = "posts";

export default function UserProfile({ user, onLogout }) {
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState("");

  const handleDeleteAccount = async () => {
    if (!user?.id) {
      setInfo("Нет id пользователя — удаление невозможно");
      return;
    }

    const ok = confirm("Удалить аккаунт? Это действие нельзя отменить.");
    if (!ok) return;

    setLoading(true);
    setInfo("");

    try {
      const url = `${API_BASE}/${RESOURCE}/${user.id}`;
      const res = await fetch(url, { method: "DELETE" });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        setInfo(`Ошибка при удалении аккаунта: ${res.status} ${text}`);
        return;
      }

      setInfo("Аккаунт удалён ✅");
      onLogout?.();
    } catch (e) {
      setInfo(`Ошибка сети при удалении: ${String(e)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className={styles.wrapper}>
      <h2 className={styles.title}>Профиль пользователя</h2>

      <p className={styles.row}><b>id:</b> {user?.id}</p>
      <p className={styles.row}><b>Логин:</b> {user?.userName}</p>
      <p className={styles.row}><b>Email:</b> {user?.email}</p>

      {info && <p className={styles.info}>{info}</p>}

      <div className={styles.actions}>
        <button className={styles.button} type="button" onClick={onLogout} disabled={loading}>
          Выйти
        </button>

        <button
          className={styles.buttonDanger}
          type="button"
          onClick={handleDeleteAccount}
          disabled={loading}
        >
          {loading ? "Удаляю..." : "Удалить аккаунт"}
        </button>
      </div>
    </section>
  );
}