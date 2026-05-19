const API_URL = "https://api.greenapi.com";

const els = {
  idInstance: document.getElementById("idInstance"),
  apiTokenInstance: document.getElementById("apiTokenInstance"),
  sendMessagePhone: document.getElementById("sendMessagePhone"),
  sendMessageText: document.getElementById("sendMessageText"),
  sendFilePhone: document.getElementById("sendFilePhone"),
  sendFileUrl: document.getElementById("sendFileUrl"),
  response: document.getElementById("response"),
};

function getCredentials() {
  const idInstance = els.idInstance.value.trim();
  const apiTokenInstance = els.apiTokenInstance.value.trim();

  if (!idInstance || !apiTokenInstance) {
    throw new Error("Укажите idInstance и ApiTokenInstance.");
  }

  return { idInstance, apiTokenInstance };
}

function buildUrl(idInstance, apiTokenInstance, method) {
  return `${API_URL}/waInstance${idInstance}/${method}/${apiTokenInstance}`;
}

function toChatId(phone) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) {
    throw new Error("Укажите номер телефона.");
  }
  return `${digits}@c.us`;
}

function fileNameFromUrl(urlString) {
  try {
    const pathname = new URL(urlString).pathname;
    const name = pathname.split("/").filter(Boolean).pop();
    if (name && name.includes(".")) {
      return name;
    }
  } catch {
    /* fall through */
  }
  return "file.bin";
}

function formatResponseBody(text) {
  if (!text) {
    return "";
  }
  try {
    return JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    return text;
  }
}

function setResponse(text, isError = false) {
  els.response.value = text;
  els.response.style.color = isError ? "#b00020" : "";
}

async function callApi({ method, httpMethod = "GET", body }) {
  const { idInstance, apiTokenInstance } = getCredentials();
  const url = buildUrl(idInstance, apiTokenInstance, method);

  const options = { method: httpMethod };
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    throw new Error(
      `Сетевая ошибка: ${error.message}. Возможна блокировка CORS — откройте страницу через локальный сервер или проверьте подключение.`
    );
  }

  const text = await response.text();
  const formatted = formatResponseBody(text);

  if (!response.ok) {
    const prefix = `HTTP ${response.status}`;
    throw new Error(formatted ? `${prefix}\n\n${formatted}` : prefix);
  }

  return formatted || "(пустой ответ)";
}

async function handleMethod(methodName, button) {
  button.disabled = true;
  setResponse("Загрузка…");

  try {
    let result;

    switch (methodName) {
      case "getSettings":
      case "getStateInstance":
        result = await callApi({ method: methodName });
        break;

      case "sendMessage":
        result = await callApi({
          method: "sendMessage",
          httpMethod: "POST",
          body: {
            chatId: toChatId(els.sendMessagePhone.value),
            message: els.sendMessageText.value,
          },
        });
        break;

      case "sendFileByUrl": {
        const urlFile = els.sendFileUrl.value.trim();
        if (!urlFile) {
          throw new Error("Укажите urlFile.");
        }
        result = await callApi({
          method: "sendFileByUrl",
          httpMethod: "POST",
          body: {
            chatId: toChatId(els.sendFilePhone.value),
            urlFile,
            fileName: fileNameFromUrl(urlFile),
          },
        });
        break;
      }

      default:
        throw new Error(`Неизвестный метод: ${methodName}`);
    }

    setResponse(result);
  } catch (error) {
    setResponse(error.message, true);
  } finally {
    button.disabled = false;
  }
}

document.querySelectorAll("[data-method]").forEach((button) => {
  button.addEventListener("click", () => {
    handleMethod(button.dataset.method, button);
  });
});
