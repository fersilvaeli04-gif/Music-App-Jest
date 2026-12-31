// Permite que Jest entienda import/export y JSX.
// La app de React (react-scripts) ignora este archivo.
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
};
