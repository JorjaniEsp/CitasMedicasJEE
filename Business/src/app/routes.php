<?php
namespace App\controllers;

use Slim\Routing\RouteCollectorProxy;
use App\Middleware\RoleMiddleware;

$app->group('/api', function(RouteCollectorProxy $api) {
    $api->group('/auth', function(RouteCollectorProxy $endpoint) {
        $endpoint->post('/login', Auth::class . ':login');
        $endpoint->delete('/loggout/{id}', Auth::class . ':loggout');
        $endpoint->patch('/refresh-session/{id}', Auth::class . ':refreshSession');
    });

    $api->group('/medicos', function(RouteCollectorProxy $endpoint) {
        $endpoint->get('[/{id}]', Medico::class . ':read');
        $endpoint->get('/filter/{offset}/{limit}', Medico::class . ':filter');
        $endpoint->post('', Medico::class . ':create');
        $endpoint->put('/{id}', Medico::class . ':update');
        $endpoint->delete('/{id}', Medico::class . ':delete');
    })->add(new RoleMiddleware([1]));

    $api->group('/pacientes', function(RouteCollectorProxy $endpoint) {
        $endpoint->get('[/{id}]', Paciente::class . ':read');
        $endpoint->get('/filter/{offset}/{limit}', Paciente::class . ':filter');
        $endpoint->post('', Paciente::class . ':create');
        $endpoint->put('/{id}', Paciente::class . ':update');
        $endpoint->delete('/{id}', Paciente::class . ':delete');
    })->add(new RoleMiddleware([1]));

    $api->group('/citas', function(RouteCollectorProxy $endpoint) {
        $endpoint->get('/paciente/{id}', Citas::class . ':readPaciente')->add(new RoleMiddleware([1, 3]));
        $endpoint->get('/medico/{id}', Citas::class . ':readMedico')->add(new RoleMiddleware([1, 2]));
        $endpoint->post('', Citas::class . ':create')->add(new RoleMiddleware([1]));
        $endpoint->put('/{id}', Citas::class . ':update')->add(new RoleMiddleware([1]));
        $endpoint->get('/filter/{offset}/{limit}', Citas::class . ':filter')->add(new RoleMiddleware([1]));
        $endpoint->get('/mis-citas', Citas::class . ':misCitas')->add(new RoleMiddleware([2, 3]));

        $endpoint->patch('/estado/{id}', Citas::class . ':updateEstado')->add(new RoleMiddleware([1, 2]));
        $endpoint->delete('/{id}', Citas::class . ':delete')->add(new RoleMiddleware([1]));
        $endpoint->patch('/cancel/{id}', Citas::class . ':cancel')->add(new RoleMiddleware([1, 3]));
    });

    $api->group('/administradores', function(RouteCollectorProxy $endpoint) {
        $endpoint->get('[/{id:[0-9]+}]', Administrador::class . ':read');
        $endpoint->get('/filter/{offset}/{limit}', Administrador::class . ':filter');
        $endpoint->post('', Administrador::class . ':create');
        $endpoint->put('/{id:[0-9]+}', Administrador::class . ':update');
        $endpoint->delete('/{id:[0-9]+}', Administrador::class . ':delete');
    })->add(new RoleMiddleware([1]));

    $api->group('/usuarios', function(RouteCollectorProxy $endpoint) {
        $endpoint->patch('/password', Usuario::class . ':changePassword')->add(new RoleMiddleware([1, 2, 3]));
        $endpoint->patch('/reset-password/{id:[0-9]+}', Usuario::class . ':resetPassword')->add(new RoleMiddleware([1]));
    });
});
