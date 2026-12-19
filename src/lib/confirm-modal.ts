type ConfirmOptions = {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "success" | "danger" | "warning";
};

export function confirmModal({
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "success"
}: ConfirmOptions): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.getElementById("bechedaw-confirm-modal")) {
      resolve(false);
      return;
    }

    const dialog = document.createElement("dialog");

    dialog.id = "bechedaw-confirm-modal";

    dialog.className =
      "fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-[440px] max-h-[90dvh] overflow-y-auto rounded-3xl border-0 bg-white p-0 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm";

    dialog.setAttribute(
      "aria-labelledby",
      "bechedaw-confirm-title"
    );

    dialog.setAttribute(
      "aria-describedby",
      "bechedaw-confirm-message"
    );

    const styles = {
      success: {
        icon: "bg-emerald-50 text-[#075e46]",
        button: "bg-[#075e46] hover:bg-[#064d3a]"
      },
      danger: {
        icon: "bg-red-50 text-red-600",
        button: "bg-red-600 hover:bg-red-700"
      },
      warning: {
        icon: "bg-amber-50 text-amber-600",
        button: "bg-amber-600 hover:bg-amber-700"
      }
    };

    const selectedStyle = styles[variant];

    dialog.innerHTML = `
      <div class="relative p-6 sm:p-8">

        <button
          type="button"
          data-close
          aria-label="Close confirmation"
          class="absolute right-5 top-5 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-gray-500 transition hover:bg-gray-200 hover:text-gray-800"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          >
            <path d="M6 6l12 12M18 6L6 18"/>
          </svg>
        </button>

        <div
          class="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full ${selectedStyle.icon}"
        >
          ${
            variant === "success"
              ? `
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <circle cx="12" cy="12" r="9"/>
                  <path d="m8 12 3 3 5-6"/>
                </svg>
              `
              : `
                <svg
                  width="40"
                  height="40"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.7"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                >
                  <path d="M10.3 3.8 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.8a2 2 0 0 0-3.4 0Z"/>
                  <path d="M12 9v4"/>
                  <path d="M12 17h.01"/>
                </svg>
              `
          }
        </div>

        <h2
          id="bechedaw-confirm-title"
          class="text-center text-2xl font-bold tracking-tight text-slate-900"
        ></h2>

        <p
          id="bechedaw-confirm-message"
          class="mt-3 text-center text-sm leading-6 text-slate-500 sm:text-base"
        ></p>

        <div class="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">

          <button
            type="button"
            data-cancel
            class="cursor-pointer rounded-xl border border-gray-200 bg-white px-4 py-3.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
          ></button>

          <button
            type="button"
            data-confirm
            class="cursor-pointer rounded-xl px-4 py-3.5 text-sm font-semibold text-white transition ${selectedStyle.button}"
          ></button>

        </div>

      </div>
    `;

    const titleElement = dialog.querySelector<HTMLElement>(
      "#bechedaw-confirm-title"
    );

    const messageElement = dialog.querySelector<HTMLElement>(
      "#bechedaw-confirm-message"
    );

    const confirmButton = dialog.querySelector<HTMLButtonElement>(
      "[data-confirm]"
    );

    const cancelButton = dialog.querySelector<HTMLButtonElement>(
      "[data-cancel]"
    );

    const closeButton = dialog.querySelector<HTMLButtonElement>(
      "[data-close]"
    );

    if (titleElement) {
      titleElement.textContent = title;
    }

    if (messageElement) {
      messageElement.textContent = message;
    }

    if (confirmButton) {
      confirmButton.textContent = confirmText;
    }

    if (cancelButton) {
      cancelButton.textContent = cancelText;
    }

    let completed = false;

    const finish = (result: boolean) => {
      if (completed) return;

      completed = true;

      dialog.close();
      dialog.remove();

      resolve(result);
    };

    confirmButton?.addEventListener("click", () => {
      finish(true);
    });

    cancelButton?.addEventListener("click", () => {
      finish(false);
    });

    closeButton?.addEventListener("click", () => {
      finish(false);
    });

    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      finish(false);
    });

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        finish(false);
      }
    });

    document.body.appendChild(dialog);

    dialog.showModal();

    cancelButton?.focus();

    if (
      !window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches
    ) {
      dialog.animate(
        [
          {
            opacity: 0,
            transform: "translateY(12px) scale(0.95)"
          },
          {
            opacity: 1,
            transform: "translateY(0) scale(1)"
          }
        ],
        {
          duration: 220,
          easing: "ease-out"
        }
      );
    }
  });
}