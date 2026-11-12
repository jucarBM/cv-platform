"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type Request = {
  message: string;
  language: "es" | "en";
  resolve: (confirmed: boolean) => void;
};
const ConfirmationContext = createContext<
  (message: string, language?: "es" | "en") => Promise<boolean>
>(() => Promise.resolve(false));
export function useConfirmation() {
  return useContext(ConfirmationContext);
}

/** Native modal focus trapping, Escape cancellation and explicit safe default focus. */
export function ConfirmationProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null);
  const modal = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (request) {
      modal.current?.showModal();
      cancel.current?.focus();
    } else modal.current?.close();
  }, [request]);
  function finish(confirmed: boolean) {
    request?.resolve(confirmed);
    setRequest(null);
  }
  return (
    <ConfirmationContext.Provider
      value={(message, language = "es") =>
        new Promise((resolve) => setRequest({ message, language, resolve }))
      }
    >
      {children}
      <dialog
        ref={modal}
        className="create-dialog confirmation-dialog"
        aria-labelledby="confirmation-title"
        aria-describedby="confirmation-message"
        onCancel={(event) => {
          event.preventDefault();
          finish(false);
        }}
      >
        <h2 id="confirmation-title">
          {request?.language === "en" ? "Confirm action" : "Confirmar acción"}
        </h2>
        <p id="confirmation-message">{request?.message}</p>
        <div className="dialog-actions">
          <button ref={cancel} type="button" onClick={() => finish(false)}>
            {request?.language === "en" ? "Cancel" : "Cancelar"}
          </button>
          <button
            type="button"
            className="primary-button"
            onClick={() => finish(true)}
          >
            {request?.language === "en" ? "Confirm" : "Confirmar"}
          </button>
        </div>
      </dialog>
    </ConfirmationContext.Provider>
  );
}
