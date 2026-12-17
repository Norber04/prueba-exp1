export default function Examen(props) {
  return (
    <div>
      <h2>Componente examen</h2>
      <p>{Number(props.latitud) + Number(props.longitud)}</p>
      <p>Texto: {props.text}</p>
      <img src={props.urlImg} />
    </div>
  );
}
