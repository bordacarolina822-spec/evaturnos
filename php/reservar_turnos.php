<?php
/**
 * Endpoint para recibir la reserva de turno vía fetch (POST).
 * Inserta el turno en la tabla 'turnos' y maneja errores.
 */

// **CRÍTICO: Activar manejo de errores para diagnóstico**
ini_set('display_errors', 0); // No mostrar errores de PHP al usuario final
error_reporting(E_ALL);

// 1. Configuración de cabeceras
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Permite peticiones desde el frontend

// 2. Incluir el archivo de configuración de la base de datos
require 'config.php';

// 3. Recibir los datos JSON
$data = json_decode(file_get_contents("php://input"), true);

// 4. Extracción de datos
$id_medico       = $data['id_medico'] ?? null;
$dni             = $data['dni'] ?? null;
$nombre_paciente = $data['nombre_paciente'] ?? null;
$fecha_turno     = $data['fecha_turno'] ?? null;
$hora_turno      = $data['hora_turno'] ?? null;
$motivo          = $data['motivo'] ?? null;
$estado          = 'Pendiente';

// 5. Validación de Datos Obligatorios
if (!$id_medico || empty($dni) || empty($nombre_paciente) || empty($fecha_turno) || empty($hora_turno)) {
    http_response_code(400); // Bad Request
    echo json_encode(['status' => 'error', 'message' => 'Faltan datos obligatorios para la reserva.']);
    exit;
}

try {
    // 6. Conexión a la Base de Datos usando PDO
    $pdo = new PDO("mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET, DB_USER, DB_PASS);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION); // Activar manejo de errores

    // 7. Preparar la Consulta de Inserción
    $sql = "INSERT INTO turnos (id_medico, dni_paciente, nombre_paciente, fecha_turno, hora_turno, motivo, estado) 
            VALUES (?, ?, ?, ?, ?, ?, ?)";
    
    $stmt = $pdo->prepare($sql);

    // 8. Ejecutar la consulta con los datos
    $stmt->execute([
        $id_medico,
        $dni,
        $nombre_paciente,
        $fecha_turno,
        $hora_turno,
        $motivo,
        $estado
    ]);

    // 9. Respuesta Exitosa
    http_response_code(201); // 201 Created
    echo json_encode(['status' => 'success', 'message' => 'Turno reservado exitosamente.']);

} catch (PDOException $e) {
    // 10. Respuesta de Error de Base de Datos (ej: turno duplicado)
    $error_msg = $e->getMessage();
    
    // Puedes personalizar el error si es por restricción UNIQUE (turno ya tomado)
    if ($e->getCode() == '23000' || strpos($error_msg, 'Duplicate entry') !== false) {
        http_response_code(409); // Conflict
        $response = ['status' => 'error', 'message' => 'El turno seleccionado ya fue reservado o hay un conflicto de datos.'];
    } else {
        http_response_code(500); // Internal Server Error
        // Para el diagnóstico, puedes devolver el mensaje de error completo:
        $response = ['status' => 'error', 'message' => 'Error de Base de Datos: ' . $error_msg];
    }
    
    echo json_encode($response);
    
} catch (Exception $e) {
    // 11. Otro tipo de error (ej: error en require)
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Error inesperado: ' . $e->getMessage()]);
}
?>