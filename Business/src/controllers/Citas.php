<?php

declare(strict_types=1);

namespace App\controllers;

use App\Services\DataService;
use App\Validators\CitasValidator;
use GuzzleHttp\Exception\ConnectException;
use GuzzleHttp\Exception\RequestException;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Citas
{
    public function __construct(private ContainerInterface $container)
    {
    }

    public function readPaciente(Request $request, Response $response, array $args): Response
    {
        return $this->readById($request, $response, $args['id'] ?? null, 'paciente_id', 'citas/paciente/');
    }

    public function readMedico(Request $request, Response $response, array $args): Response
    {
        return $this->readById($request, $response, $args['id'] ?? null, 'medico_id', 'citas/medico/');
    }

    public function create(Request $request, Response $response, array $args): Response
    {
        $body = $this->readBody($request);
        $data = json_decode($body, true);
        if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE) {
            return $this->json($response, ['errors' => ['body' => 'Debe enviar un objeto JSON válido.']], 422);
        }

        $errors = (new CitasValidator())->validateCreate($data);
        if ($errors !== []) {
            return $this->json($response, ['errors' => $errors], 422);
        }
        $body = json_encode($this->normalize($data), JSON_THROW_ON_ERROR);

        try {
            $upstream = $this->container->get(DataService::class)->post('citas', $body);
            return $this->proxyResponse($response, $upstream);
        } catch (ConnectException) {
            return $this->json($response, ['error' => 'El servicio de datos no está disponible.'], 502);
        } catch (RequestException) {
            return $this->json($response, ['error' => 'No se pudo consultar el servicio de datos.'], 502);
        }
    }

    public function update(Request $request, Response $response, array $args): Response
    {
        $validator = new CitasValidator();
        $id = $args['id'] ?? null;
        $idErrors = $validator->validateId($id);
        if ($idErrors !== []) {
            return $this->json($response, ['errors' => $idErrors], 422);
        }

        $body = $this->readBody($request);
        $data = json_decode($body, true);
        if (!is_array($data) || json_last_error() !== JSON_ERROR_NONE) {
            return $this->json($response, ['errors' => ['body' => 'Debe enviar un objeto JSON válido.']], 422);
        }

        $errors = $validator->validateUpdate($data);
        if ($errors !== []) {
            return $this->json($response, ['errors' => $errors], 422);
        }
        $body = json_encode($this->normalize($data), JSON_THROW_ON_ERROR);

        try {
            $upstream = $this->container->get(DataService::class)->put('citas/' . rawurlencode((string) $id), $body);
            return $this->proxyResponse($response, $upstream);
        } catch (ConnectException) {
            return $this->json($response, ['error' => 'El servicio de datos no está disponible.'], 502);
        } catch (RequestException) {
            return $this->json($response, ['error' => 'No se pudo consultar el servicio de datos.'], 502);
        }
    }

    private function readById(Request $request, Response $response, mixed $id, string $field, string $path): Response {
        $errors = (new CitasValidator())->validateId($id, $field);
        if ($errors !== []) {
            return $this->json($response, ['errors' => $errors], 422);
        }

        try {
            if (!$this->esDueno($request, $field, $id)) {
                return $this->json($response, ['error' => 'No tiene permiso para ver estas citas.'], 403);
            }
            $upstream = $this->container->get(DataService::class)->get($path . rawurlencode((string) $id));
            return $this->proxyResponse($response, $upstream);
        } catch (ConnectException) {
            return $this->json($response, ['error' => 'El servicio de datos no está disponible.'], 502);
        } catch (RequestException) {
            return $this->json($response, ['error' => 'No se pudo consultar el servicio de datos.'], 502);
        }
    }

    private function esDueno(Request $request, string $field, mixed $id): bool
    {
        $token = $request->getAttribute('token');
        if ((int) $token['rol_id'] === 1) {
            return true;
        }

        $upstream = $this->container->get(DataService::class)->get('citas/usuario/' . (int) $token['sub']);
        $usuario = json_decode((string) $upstream->getBody(), true);

        return (int) ($usuario[$field] ?? 0) === (int) $id;
    }

    public function updateEstado(Request $request, Response $response, array $args): Response
    {
        $validator = new CitasValidator();
        $data = json_decode($this->readBody($request), true);
        $data = is_array($data) ? $data : [];
        $errors = $validator->validateId($args['id']) + $validator->validateEstado($data);
        if ($errors !== []) {
            return $this->json($response, ['errors' => $errors], 422);
        }

        $token = $request->getAttribute('token');
        $esMedico = (int) $token['rol_id'] === 2;
        if ($esMedico && $data['estado'] !== 'Completada') {
            return $this->json($response, ['error' => 'El médico solo puede marcar citas como atendidas.'], 403);
        }

        try {
            $service = $this->container->get(DataService::class);
            if ($esMedico) {
                $consulta = $service->get('citas/' . (int) $args['id']);
                if ($consulta->getStatusCode() !== 200) {
                    return $this->proxyResponse($response, $consulta);
                }
                $cita = json_decode((string) $consulta->getBody(), true)['data'];
                if (!$this->esDueno($request, 'medico_id', $cita['medico_id'])) {
                    return $this->json($response, ['error' => 'Esta cita no le corresponde.'], 403);
                }
            }
            $upstream = $service->patch('citas/estado/' . (int) $args['id'], json_encode(['estado' => $data['estado']]));
            return $this->proxyResponse($response, $upstream);
        } catch (ConnectException) {
            return $this->json($response, ['error' => 'El servicio de datos no está disponible.'], 502);
        } catch (RequestException) {
            return $this->json($response, ['error' => 'No se pudo consultar el servicio de datos.'], 502);
        }
    }

    public function delete(Request $request, Response $response, array $args): Response
    {
        $errors = (new CitasValidator())->validateId($args['id']);
        if ($errors !== []) {
            return $this->json($response, ['errors' => $errors], 422);
        }
        try {
            $upstream = $this->container->get(DataService::class)->delete('citas/' . (int) $args['id']);
            return $this->proxyResponse($response, $upstream);
        } catch (ConnectException) {
            return $this->json($response, ['error' => 'El servicio de datos no está disponible.'], 502);
        } catch (RequestException) {
            return $this->json($response, ['error' => 'No se pudo consultar el servicio de datos.'], 502);
        }
    }

    private function readBody(Request $request): string
    {
        $request->getBody()->rewind();
        return (string) $request->getBody();
    }

    private function normalize(array $data): array
    {
        foreach (['paciente_id', 'medico_id'] as $field) {
            if (array_key_exists($field, $data)) {
                $data[$field] = (int) $data[$field];
            }
        }

        if (array_key_exists('fecha_hora', $data)) {
            $data['fecha_hora'] = trim($data['fecha_hora']);
        }
        if (isset($data['motivo'])) {
            $data['motivo'] = trim($data['motivo']);
            if ($data['motivo'] === '') {
                $data['motivo'] = null;
            }
        }

        return $data;
    }

    private function proxyResponse(Response $response, Response $upstream): Response
    {
        $response->getBody()->write((string) $upstream->getBody());
        return $response
            ->withHeader('Content-Type', $upstream->getHeaderLine('Content-Type') ?: 'application/json; charset=utf-8')
            ->withStatus($upstream->getStatusCode());
    }

    public function filter(Request $request, Response $response, array $args): Response {
        $params = $request->getQueryParams();
        $errors = (new CitasValidator())->validateFilters($params);
        if ($errors !== []) {
            return $this->json($response, ['errors' => $errors], 422);
        }

        $path = 'citas/filter/' . rawurlencode($args['offset']) . '/' . rawurlencode($args['limit']);

        try {
            $upstream = $this->container->get(DataService::class)->get($path, $params);
            return $this->proxyResponse($response, $upstream);
        } catch (ConnectException) {
            return $this->json($response, ['error' => 'El servicio de datos no está disponible.'], 502);
        } catch (RequestException) {
            return $this->json($response, ['error' => 'No se pudo consultar el servicio de datos.'], 502);
        }
    }

    public function misCitas(Request $request, Response $response, array $args): Response {
        $usuarioId = (int) $request->getAttribute('token')['sub'];
        try {
            $upstream = $this->container->get(DataService::class)->get('citas/usuario/' . $usuarioId);
            return $this->proxyResponse($response, $upstream);
        } catch (ConnectException) {
            return $this->json($response, ['error' => 'El servicio de datos no está disponible.'], 502);
        } catch (RequestException) {
            return $this->json($response, ['error' => 'No se pudo consultar el servicio de datos.'], 502);
        }
    }
    
    public function cancel(Request $request, Response $response, array $args): Response {
        $validator = new CitasValidator();
        $errors = $validator->validateId($args['id']);
        if ($errors !== []) {
            return $this->json($response, ['errors' => $errors], 422);
        }
        $id = (int) $args['id'];

        try {
            $service = $this->container->get(DataService::class);
            $consulta = $service->get('citas/' . $id);
            if ($consulta->getStatusCode() !== 200) {
                return $this->proxyResponse($response, $consulta);
            }
            $cita = json_decode((string) $consulta->getBody(), true)['data'];

            if ((int) $request->getAttribute('token')['rol_id'] === 3) {
                if (!$this->esDueno($request, 'paciente_id', $cita['paciente_id'])) {
                    return $this->json($response, ['error' => 'Esta cita no le corresponde.'], 403);
                }
                $horas = $this->container->get('config')->citas_horas_min_cancelacion;
                $errors = $cita['estado'] === 'Programada'
                    ? $validator->validateCancelacion($cita['fecha_hora'], $horas)
                    : [];
                if ($errors !== []) {
                    return $this->json($response, ['errors' => $errors], 409);
                }
            }

            return $this->proxyResponse($response, $service->patch('citas/cancel/' . $id, '{}'));
        } catch (ConnectException) {
            return $this->json($response, ['error' => 'El servicio de datos no está disponible.'], 502);
        } catch (RequestException) {
            return $this->json($response, ['error' => 'No se pudo consultar el servicio de datos.'], 502);
        }
    }

    private function json(Response $response, array $payload, int $status): Response
    {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));
        return $response
            ->withHeader('Content-Type', 'application/json; charset=utf-8')
            ->withStatus($status);
    }
}