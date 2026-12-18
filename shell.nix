{ pkgs ? import <nixpkgs> { } }:

pkgs.mkShell {
    packages = [ pkgs.bun pkgs.nodejs ];
    LD_LIBRARY_PATH = pkgs.lib.makeLibraryPath [ pkgs.stdenv.cc.cc.lib ];
}
