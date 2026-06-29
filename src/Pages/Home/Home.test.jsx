import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Home from "./Home";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

vi.mock("../../Components/FavoriteButton/FavoriteButton", () => ({
  default: () => <button>★</button>,
}));

vi.mock("../../services/apodService", () => ({
  getAllApod: vi.fn(),
}));

import { getAllApod } from "../../services/apodService";

const renderHome = (searchQuery = "") =>
  render(
    <MemoryRouter>
      <Home searchQuery={searchQuery} />
    </MemoryRouter>,
  );

const fakeItems = [
  {
    id: "1",
    title: "Galaxia Andrómeda",
    date: "2024-01-01",
    url: "https://img1.jpg",
  },
  {
    id: "2",
    title: "Nebulosa del Cangrejo",
    date: "2024-01-02",
    url: "https://img2.jpg",
  },
];

describe("Home - hero section", () => {
  it("muestra el título del hero", async () => {
    getAllApod.mockResolvedValue(fakeItems);

    renderHome();

    expect(screen.getByText("home.title")).toBeInTheDocument();
  });

  it("muestra el subtítulo del hero", async () => {
    getAllApod.mockResolvedValue(fakeItems);

    renderHome();

    expect(screen.getByText("home.subtitle")).toBeInTheDocument();
  });
});

describe("Home - estado de carga", () => {
  it("muestra el texto de carga mientras espera los datos", () => {
    getAllApod.mockReturnValue(new Promise(() => { }));

    renderHome();
    expect(screen.getByText("home.loading")).toBeInTheDocument();
  });

  it("oculta el texto de carga cuando los datos llegan", async () => {
    getAllApod.mockResolvedValue(fakeItems);

    renderHome();
    await waitFor(() => {
      expect(screen.queryByText("home.loading")).not.toBeInTheDocument();
    });
  });
});

describe("Home - con resultados", () => {
  it("muestra las cards cuando los datos cargan correctamente", async () => {
    getAllApod.mockResolvedValue(fakeItems);

    renderHome();
    await waitFor(() => {
      expect(screen.getByText("Galaxia Andrómeda")).toBeInTheDocument();
      expect(screen.getByText("Nebulosa del Cangrejo")).toBeInTheDocument();
    });
  });

  it("muestra la fecha de cada item", async () => {
    getAllApod.mockResolvedValue(fakeItems);

    renderHome();

    await waitFor(() => {
      expect(screen.getByText("2024-01-01")).toBeInTheDocument();
      expect(screen.getByText("2024-01-02")).toBeInTheDocument();
    });
  });

  it("NO muestra el mensaje de sin resultados cuando hay datos", async () => {
    getAllApod.mockResolvedValue(fakeItems);

    renderHome();

    await waitFor(() => {
      expect(screen.queryByText("home.noResults")).not.toBeInTheDocument();
    });
  });
});

describe("Home - sin resultados", () => {
  it("muestra el mensaje de sin resultados cuando el servicio devuelve vacío", async () => {
    getAllApod.mockResolvedValue([]);

    renderHome();

    await waitFor(() => {
      expect(screen.getByText("home.noResults")).toBeInTheDocument();
    });
  });

  it("NO muestra cards cuando no hay resultados", async () => {
    getAllApod.mockResolvedValue([]);

    renderHome();

    await waitFor(() => {
      expect(screen.queryByText("Galaxia Andrómeda")).not.toBeInTheDocument();
    });
  });
});

describe("Home - búsqueda", () => {
  it("llama al servicio con la searchQuery recibida", async () => {
    getAllApod.mockResolvedValue(fakeItems);

    renderHome("nebulosa");

    await waitFor(() => {
      expect(getAllApod).toHaveBeenCalledWith(1, 10, "nebulosa");
    });
  });

  it("llama al servicio desde la página 1 al montar", async () => {
    getAllApod.mockResolvedValue(fakeItems);

    renderHome();

    await waitFor(() => {
      expect(getAllApod).toHaveBeenCalledWith(1, 10, "");
    });
  });
});

describe("Home - manejo de errores", () => {
  it("oculta el loading si el servicio falla", async () => {
    getAllApod.mockRejectedValue(new Error("Network error"));

    renderHome();

    await waitFor(() => {
      expect(screen.queryByText("home.loading")).not.toBeInTheDocument();
    });
  });
});
