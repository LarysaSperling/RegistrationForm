import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import styles from "./styles.module.css";

const API_BASE = "https://699eb2fe78dda56d396b07d3.mockapi.io";
const RESOURCE = "posts";
const USERNAME_DEBOUNCE_MS = 500;

export default function RegistrationForm({ onRegistered }) {
  const [serverInfo, setServerInfo] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid, isValidating, isSubmitting },
  } = useForm({
    mode: "onChange",
    defaultValues: {
      userName: "",
      email: "",
      firstName: "",
      lastName: "",
      password: "",
      confirmPassword: "",
      age: "",
      phone: "",
      agree: false,
    },
  });

  const password = watch("password");

  const cacheRef = useRef(new Map());
  const timerRef = useRef(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const errId = (name) => `${name}-error`;
  const hintId = (name) => `${name}-hint`;

 
  const validatePhone = (val) => {
    const raw = String(val || "").trim();

    if (!raw) return "Телефон обязателен";
    if (!raw.startsWith("+")) return "Телефон должен начинаться с +";

    const digits = raw.replace(/\D/g, ""); 
    if (digits.length < 11 || digits.length > 13) {
      return "Нужно: код страны (1–3 цифры) + 10 цифр номера";
    }

    const codeLen = digits.length - 10;
    if (codeLen < 1 || codeLen > 3) return "Код страны должен быть 1–3 цифры";

    return true;
  };

  const checkUserNameAvailable = useMemo(() => {
    return (userName) =>
      new Promise((resolve) => {
        const value = (userName || "").trim();

        if (!value) return resolve(true);
        if (value.length < 4) return resolve(true);

        if (cacheRef.current.has(value)) return resolve(cacheRef.current.get(value));

        if (timerRef.current) clearTimeout(timerRef.current);

        const seq = ++requestSeqRef.current;

        timerRef.current = setTimeout(async () => {
          try {
          
            const res = await fetch(`${API_BASE}/${RESOURCE}`);
            if (seq !== requestSeqRef.current) return;

            if (!res.ok) return resolve("Не удалось проверить логин (ошибка сервера)");

            const data = await res.json();
            const taken =
              Array.isArray(data) &&
              data.some((item) => String(item.userName || "").trim() === value);

            const result = taken ? "Этот логин уже занят" : true;
            cacheRef.current.set(value, result);
            resolve(result);
          } catch {
            resolve("Ошибка сети при проверке логина");
          }
        }, USERNAME_DEBOUNCE_MS);
      });
  }, []);

  const onSubmit = async (data) => {
    setServerInfo("");

    const payload = {
      
      title: "registration",
      text: "user registered",
      date: new Date().toISOString(),

      userName: data.userName.trim(),
      email: data.email.trim(),
      name: `${data.firstName.trim()} ${data.lastName.trim()}`.trim(),

      age: Number(data.age),
      phone: data.phone.trim(),
      createdAt: new Date().toISOString(),
    };

    const res = await fetch(`${API_BASE}/${RESOURCE}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      setServerInfo("Ошибка при регистрации (POST)");
      return;
    }

    const saved = await res.json();
    setServerInfo(`✅ Зарегистрировано. id: ${saved.id}`);
    onRegistered?.(saved);
    reset();
  };

  return (
    <section className={styles.wrapper} aria-labelledby="registration-title">
      <h2 className={styles.title} id="registration-title">
        Welcome to website
      </h2>

      {serverInfo && (
        <p className={styles.serverInfo} role="status" aria-live="polite">
          {serverInfo}
        </p>
      )}

      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      
        <div className={styles.field}>
          <label className={styles.label} htmlFor="userName">
            Username <span aria-hidden="true">*</span>
          </label>
          <input
            id="userName"
            className={styles.input}
            placeholder="my_username"
            autoComplete="username"
            aria-required="true"
            aria-invalid={errors.userName ? "true" : "false"}
            aria-describedby={errors.userName ? errId("userName") : hintId("userName")}
            {...register("userName", {
              required: "Логин обязателен",
              minLength: { value: 4, message: "Минимум 4 символа" },
              maxLength: { value: 20, message: "Максимум 20 символов" },
              pattern: {
                value: /^[A-Za-z0-9_]+$/,
                message: "Только латиница, цифры и _",
              },
              validate: checkUserNameAvailable, 
            })}
          />
          {!errors.userName ? (
            <p className={styles.hint} id={hintId("userName")}>
              {isValidating ? "Проверяю логин…" : "\u00A0"}
            </p>
          ) : (
            <p className={styles.hint} id={errId("userName")} role="alert">
              {errors.userName.message}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="email">
            Email <span aria-hidden="true">*</span>
          </label>
          <input
            id="email"
            className={styles.input}
            placeholder="email@example.com"
            autoComplete="email"
            inputMode="email"
            aria-required="true"
            aria-invalid={errors.email ? "true" : "false"}
            aria-describedby={errors.email ? errId("email") : undefined}
            {...register("email", {
              required: "Email обязателен",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
                message: "Некорректный email",
              },
            })}
          />
          <p className={styles.hint} id={errId("email")} role={errors.email ? "alert" : undefined}>
            {errors.email?.message || "\u00A0"}
          </p>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="firstName">
            First name <span aria-hidden="true">*</span>
          </label>
          <input
            id="firstName"
            className={styles.input}
            placeholder="John"
            autoComplete="given-name"
            aria-required="true"
            aria-invalid={errors.firstName ? "true" : "false"}
            aria-describedby={errors.firstName ? errId("firstName") : undefined}
            {...register("firstName", {
              required: "Имя обязательно",
              minLength: { value: 2, message: "Минимум 2 символа" },
              pattern: {
                value: /^[A-Za-zА-Яа-яЁё]+$/,
                message: "Только буквы (кириллица или латиница)",
              },
            })}
          />
          <p
            className={styles.hint}
            id={errId("firstName")}
            role={errors.firstName ? "alert" : undefined}
          >
            {errors.firstName?.message || "\u00A0"}
          </p>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="lastName">
            Last name <span aria-hidden="true">*</span>
          </label>
          <input
            id="lastName"
            className={styles.input}
            placeholder="Smith"
            autoComplete="family-name"
            aria-required="true"
            aria-invalid={errors.lastName ? "true" : "false"}
            aria-describedby={errors.lastName ? errId("lastName") : undefined}
            {...register("lastName", {
              required: "Фамилия обязательна",
              minLength: { value: 2, message: "Минимум 2 символа" },
              pattern: {
                value: /^[A-Za-zА-Яа-яЁё]+$/,
                message: "Только буквы (кириллица или латиница)",
              },
            })}
          />
          <p className={styles.hint} id={errId("lastName")} role={errors.lastName ? "alert" : undefined}>
            {errors.lastName?.message || "\u00A0"}
          </p>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="password">
            Password <span aria-hidden="true">*</span>
          </label>
          <input
            id="password"
            className={styles.input}
            type="password"
            placeholder="******"
            autoComplete="new-password"
            aria-required="true"
            aria-invalid={errors.password ? "true" : "false"}
            aria-describedby={errors.password ? errId("password") : undefined}
            {...register("password", {
              required: "Пароль обязателен",
              minLength: { value: 6, message: "Минимум 6 символов" },
              pattern: {
                value: /^(?=.*[A-Z])(?=.*\d).{6,}$/,
                message: "Нужны хотя бы 1 заглавная буква и 1 цифра",
              },
            })}
          />
          <p className={styles.hint} id={errId("password")} role={errors.password ? "alert" : undefined}>
            {errors.password?.message || "\u00A0"}
          </p>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="confirmPassword">
            Confirm password <span aria-hidden="true">*</span>
          </label>
          <input
            id="confirmPassword"
            className={styles.input}
            type="password"
            placeholder="******"
            autoComplete="new-password"
            aria-required="true"
            aria-invalid={errors.confirmPassword ? "true" : "false"}
            aria-describedby={errors.confirmPassword ? errId("confirmPassword") : undefined}
            {...register("confirmPassword", {
              required: "Подтверждение обязательно",
              validate: (val) => val === password || "Пароли не совпадают",
            })}
          />
          <p
            className={styles.hint}
            id={errId("confirmPassword")}
            role={errors.confirmPassword ? "alert" : undefined}
          >
            {errors.confirmPassword?.message || "\u00A0"}
          </p>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="age">
            Age <span aria-hidden="true">*</span>
          </label>
          <input
            id="age"
            className={styles.input}
            type="number"
            placeholder="18"
            inputMode="numeric"
            autoComplete="off"
            aria-required="true"
            aria-invalid={errors.age ? "true" : "false"}
            aria-describedby={errors.age ? errId("age") : undefined}
            {...register("age", {
              required: "Возраст обязателен",
              valueAsNumber: true,
              min: { value: 18, message: "Минимум 18" },
              max: { value: 100, message: "Максимум 100" },
            })}
          />
          <p className={styles.hint} id={errId("age")} role={errors.age ? "alert" : undefined}>
            {errors.age?.message || "\u00A0"}
          </p>
        </div>

     
        <div className={styles.field}>
          <label className={styles.label} htmlFor="phone">
            Phone <span aria-hidden="true">*</span>
          </label>
          <input
            id="phone"
            className={styles.input}
            placeholder="+65XXXXXX XX-XX"
            autoComplete="tel"
            inputMode="tel"
            aria-required="true"
            aria-invalid={errors.phone ? "true" : "false"}
            aria-describedby={errors.phone ? errId("phone") : hintId("phone")}
            {...register("phone", {
              required: "Телефон обязателен",
              validate: validatePhone,
            })}
          />
          {!errors.phone ? (
            <p className={styles.hint} id={hintId("phone")}>
              Можно вводить пробелы/дефисы. Формат: +код(1–3 цифры) и 10 цифр номера.
            </p>
          ) : (
            <p className={styles.hint} id={errId("phone")} role="alert">
              {errors.phone.message}
            </p>
          )}
        </div>

       
        <fieldset className={styles.fieldset}>
          <legend className={styles.legend}>Agreement</legend>

          <label className={styles.checkboxRow} htmlFor="agree">
            <input
              id="agree"
              type="checkbox"
              className={styles.checkbox}
              aria-required="true"
              aria-invalid={errors.agree ? "true" : "false"}
              aria-describedby={errors.agree ? errId("agree") : undefined}
              {...register("agree", { required: "Нужно согласиться" })}
            />
            <span>Согласен(а) с правилами</span>
          </label>

          <p className={styles.hint} id={errId("agree")} role={errors.agree ? "alert" : undefined}>
            {errors.agree?.message || "\u00A0"}
          </p>
        </fieldset>

        <button
          className={styles.button}
          type="submit"
          disabled={!isValid || isValidating || isSubmitting}
          aria-disabled={!isValid || isValidating || isSubmitting}
        >
          {isSubmitting ? "Отправка..." : "Зарегистрироваться"}
        </button>
      </form>
    </section>
  );
}