import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../app.js";
import Movie from "../models/movie.model.js";

describe("API de Movies - CRUD completo", () => {
  // ============================================
  // CREATE - POST /api/movies
  // ============================================
  describe("POST /api/movies", () => {
    it("debería crear una película correctamente", async () => {
      // TODO: Enviar un POST a /api/movies con datos válidos
      // Verificar que la respuesta tiene status 201
      // Verificar que el body contiene los datos enviados y un _id
      // Verificar que la película se guardó en la base de datos
      const newMovie = {
        title: "Inception",
        director: "Christopher Nolan",
        year: 2024,
        genre: "Mistery",
        rating: 8
      };

      const response = await request(app)
        .post("/api/movies")
        .send(newMovie)
        .expect(201);

      expect(response.body.title).toBe("Inception");
      expect(response.body.director).toBe("Christopher Nolan");
      expect(response.body.year).toBe(2024);
      expect(response.body.genre).toBe("Mistery");
      expect(response.body.rating).toBe(8);

      const bookInDB = await Movie.findById(response.body._id);
      expect(bookInDB).not.toBeNull();
      expect(bookInDB.title).toBe("Inception");

    });

    it("debería devolver 400 si falta el título", async () => {
      // TODO: Enviar un POST sin el campo "title"
      // Verificar que la respuesta tiene status 400
      // Verificar que el body contiene errores de validación (ej: response.body.title)
      const badMovie = {};

      const response = await request(app)
        .post("/api/movies")
        .send(badMovie)
        .expect(400);

      expect(response.body.title.message).toBe("Path `title` is required.");

    });

    it("debería devolver 400 si falta el director", async () => {
      // TODO: Enviar un POST sin el campo "director"
      // Verificar que la respuesta tiene status 400
      // Verificar que el body contiene errores de validación (ej: response.body.director)                                                                                                                                  

      const badMovie = {
        title: "Inception",
        year: 2024,
        genre: "Mistery",
        rating: 8
      };
      const response = await request(app)
        .post("/api/movies")
        .send(badMovie)
        .expect(400);

      expect(response.body.director.message).toBe("Path `director` is required.");
    });

    // BONUS: Escribe un test que verifique que el rating no puede ser mayor a 10
  });

  // ============================================
  // READ ALL - GET /api/movies
  // ============================================
  describe("GET /api/movies", () => {
    it("debería devolver un array con las películas existentes", async () => {
      // TODO: Hacer GET a /api/movies
      // Verificar que la respuesta tiene status 200
      // Verificar que el body es un array
      const response = await request(app)
        .get("/api/movies")
        .expect(200);

      expect(response.body).toBeInstanceOf(Array);

    });
  });

  // ============================================
  // READ ONE - GET /api/movies/:id
  // ============================================
  describe("GET /api/movies/:id", () => {
    it("debería devolver una película por su ID", async () => {
      // TODO: Crear una película directamente en la BDD con Movie.create()
      // Hacer GET a /api/movies/:id con el ID de la película creada
      // Verificar que la respuesta tiene status 200
      // Verificar que el body contiene los datos correctos

      const movie = await Movie.create({
        title: "Inception",
        director: "Christopher Nolan",
        year: 2024,
        genre: "Mistery",
        rating: 8
      });

      const response = await request(app)
        .get(`/api/movies/${movie._id}`)
        .expect(200);

      expect(response.body.title).toBe("Inception");
      expect(response.body.director).toBe("Christopher Nolan");

    });

    it("debería devolver 404 si la película no existe", async () => {
      // TODO: Hacer GET con un ID válido pero inexistente (ej: '64f1a2b3c4d5e6f7a8b9c0d1')
      // Verificar que la respuesta tiene status 404
      // Verificar que el mensaje es 'Película no encontrada'
      const fakeId = "64f1a2b3c4d5e6f7a8b9c0d1";

      const response = await request(app)
        .get(`/api/movies/${fakeId}`)
        .expect(404);

      expect(response.body.message).toBe("Película no encontrada");
    });
  });

  // ============================================
  // UPDATE - PATCH /api/movies/:id
  // ============================================
  describe("PATCH /api/movies/:id", () => {
    it("debería actualizar parcialmente una película existente", async () => {
      // TODO: Crear una película en la BDD
      // Enviar PATCH con solo algunos campos modificados
      // Verificar status 200
      // Verificar que los campos enviados se actualizaron
      // Verificar que los campos NO enviados mantienen su valor original
      const movie = await Movie.create({
        title: "Inception",
        director: "Christopher Nolan",
        year: 2024,
        genre: "Mistery",
        rating: 8
      });
      const response = await request(app)
        .patch(`/api/movies/${movie._id}`)
        .send({ title: "Inception 2" })
        .expect(200);

      expect(response.body.title).toBe("Inception 2");
      expect(response.body.director).toBe("Christopher Nolan");
      expect(response.body.year).toBe(2024);
    });

    it("debería devolver 404 si la película a actualizar no existe", async () => {
      // TODO: Enviar PATCH a un ID inexistente
      // Verificar status 404
      const fakeId = "64f1a2b3c4d5e6f7a8b9c0d1";

      await request(app)
        .patch(`/api/movies/${fakeId}`)
        .send({ title: "Inception 2" })
        .expect(404);
    });
  });

  // ============================================
  // DELETE - DELETE /api/movies/:id
  // ============================================
  describe("DELETE /api/movies/:id", () => {
    it("debería eliminar una película existente", async () => {
      // TODO: Crear una película en la BDD
      // Enviar DELETE a /api/movies/:id
      // Verificar status 204
      // Verificar que la película ya NO existe en la BDD
      const movie = await Movie.create({
        title: "Inception",
        director: "Christopher Nolan",
        year: 2024,
        genre: "Mistery",
        rating: 8
      });
      await request(app)
        .delete(`/api/movies/${movie._id}`)
        .expect(204);

      const movieInDB = await Movie.findById(movie._id)
      expect(movieInDB).toBeNull();
    });

    it("debería devolver 404 si la película a eliminar no existe", async () => {
      // TODO: Enviar DELETE a un ID inexistente
      // Verificar status 404
        const fakeId = "64f1a2b3c4d5e6f7a8b9c0d1";

        await request(app)
          .delete(`/api/movies/${fakeId}`)
          .expect(404);
      });
    });
  });

  // ============================================
  // BONUS: Flujo completo CRUD
  // ============================================
  describe("Flujo completo CRUD", () => {
    it("debería crear, leer, actualizar y eliminar una película", async () => {
      // TODO (BONUS): Implementar el flujo completo en un solo test
      // 1. POST - Crear una película → verificar 201
      // 2. GET  - Leer la película creada → verificar 200 y datos correctos
      // 3. PATCH - Actualizar el título → verificar 200 y cambio aplicado
      // 4. DELETE - Eliminar la película → verificar 204
      // 5. GET  - Intentar leer la película eliminada → verificar 404
    });
  });
