<?php
/**
 * Archivo de configuración de la Base de Datos para XAMPP
 */

// Parámetros de la Base de Datos
define('DB_HOST', 'localhost');
define('DB_NAME', 'clinica'); // Nombre de la DB que creaste en el paso 1
define('DB_USER', 'root');     // Usuario por defecto de XAMPP
define('DB_PASS', '');         // Contraseña por defecto de XAMPP (vacía)
define('DB_CHARSET', 'utf8mb4');
$conexion = mysqli_connect("localhost", "root", "", "mi_base_de_datos");
if (!$conexion) { die("Conexión fallida: " . mysqli_connect_error()); }
?>