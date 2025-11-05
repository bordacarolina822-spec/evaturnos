<?php
header('Content-Type: application/json; charset=utf-8');
require 'config.php';

$id_medico = intval($_POST['id_medico'] ?? 0);
$nombre = trim($_POST['nombre_paciente'] ?? '');
$dni = trim($_POST['dni'] ?? '');
$contacto = trim($_POST['contacto_paciente'] ?? '');
$fecha = $_POST['fecha'] ?? '';
$hora = $_POST['hora'] ?? '';
$motivo = trim($_POST['motivo'] ?? '');

if (!$id_medico || !$nombre || !$dni || !$contacto || !$fecha || !$hora) {
  echo json_encode(['status' => 'error', 'message' => 'Faltan datos obligatorios']);
  exit;
}

$check = $conexion->prepare("SELECT id FROM turnos WHERE id_medico=? AND fecha_turno=? AND hora_turno=?");
$check->bind_param("iss", $id_medico, $fecha, $hora);
$check->execute();
$check->store_result();
if ($check->num_rows > 0) {
  echo json_encode(['status' => 'error', 'message' => 'La hora ya está ocupada']);
  exit;
}
$check->close();

$stmt = $conexion->prepare("INSERT INTO turnos (id_medico, nombre_paciente, dni, contacto, fecha_turno, hora_turno, motivo, creado_at) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())");
$stmt->bind_param("issssss", $id_medico, $nombre, $dni, $contacto, $fecha, $hora, $motivo);
if ($stmt->execute()) {
  echo json_encode(['status' => 'success', 'message' => 'Turno guardado correctamente']);
} else {
  echo json_encode(['status' => 'error', 'message' => 'Error al guardar el turno']);
}
$stmt->close();
?>
