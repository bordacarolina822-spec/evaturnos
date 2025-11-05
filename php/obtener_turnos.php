<?php
header('Content-Type: application/json; charset=utf-8');
require 'config.php';

$id_medico = isset($_GET['id_medico']) ? intval($_GET['id_medico']) : null;
$fecha = $_GET['fecha'] ?? null;

if (!$id_medico || !$fecha) {
  echo json_encode(['status' => 'error', 'message' => 'Faltan parámetros']);
  exit;
}

$query = "SELECT hora_turno FROM turnos WHERE id_medico = ? AND fecha_turno = ?";
$stmt = $conexion->prepare($query);
$stmt->bind_param("is", $id_medico, $fecha);
$stmt->execute();
$result = $stmt->get_result();

$turnos = [];
while ($row = $result->fetch_assoc()) {
  $turnos[] = $row;
}

echo json_encode(['status' => 'success', 'turnos' => $turnos]);
?>
