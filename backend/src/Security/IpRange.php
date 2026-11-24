<?php
declare(strict_types=1);

namespace TheValue\Security;

/** Comprueba si una IP está en una lista de IPs o rangos CIDR (IPv4 e IPv6). */
final class IpRange
{
    /** @param string[] $ranges */
    public static function matches(string $ip, array $ranges): bool
    {
        $bin = @inet_pton($ip);
        if ($bin === false) {
            return false;
        }
        foreach ($ranges as $range) {
            if (self::inRange($bin, (string) $range)) {
                return true;
            }
        }
        return false;
    }

    private static function inRange(string $ipBin, string $range): bool
    {
        [$net, $bits] = array_pad(explode('/', trim($range), 2), 2, null);
        $netBin = @inet_pton((string) $net);
        if ($netBin === false || strlen($netBin) !== strlen($ipBin)) {
            return false;
        }
        $max = strlen($ipBin) * 8;
        $bits = $bits === null ? $max : (int) $bits;
        if ($bits < 0 || $bits > $max) {
            return false;
        }
        $bytes = intdiv($bits, 8);
        if (substr($ipBin, 0, $bytes) !== substr($netBin, 0, $bytes)) {
            return false;
        }
        $rest = $bits % 8;
        if ($rest === 0) {
            return true;
        }
        $mask = (0xFF << (8 - $rest)) & 0xFF;
        return (ord($ipBin[$bytes]) & $mask) === (ord($netBin[$bytes]) & $mask);
    }
}
