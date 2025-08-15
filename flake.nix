{
	description = "Dev Environment";

	inputs = {
		nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
	};

	outputs = { self, ... } @inputs: let
		pkgs = import inputs.nixpkgs { system="x86_64-linux"; config.allowUnfree = true; };
	in {
	pkgs.config.allowUnfree = true;
	devShell.x86_64-linux = pkgs.mkShell {
		packages = [
			pkgs.nodejs
			pkgs.yarn
			pkgs.ngrok

			pkgs.nodePackages.vercel
		];

		shellHook = ''
				# ngrok start decentralearn
			'';
		};
	};
}
