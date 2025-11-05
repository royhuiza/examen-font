import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { Header } from "../header/header";
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Estudiante } from '../../models/estudiante';
import { Carrera } from '../../models/carrera';
import { CarreraService } from '../../services/carrera';
import { RouterLink } from '@angular/router';
import { EstudianteService } from '../../services/estudiante';

@Component({
  selector: 'app-estudiante',
  standalone: true,
  imports: [Header, CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './estudiante.html',
  styleUrl: './estudiante.css',
})
export class EstudianteComponent {
  private fb = inject(FormBuilder);
  private service = inject(EstudianteService);
  private carreraService = inject(CarreraService);

  estudiantes: Estudiante[] = [];
  carreras: Carrera[] = [];
  tituloModal = 'Nuevo estudiante';
  editId: number | null = null;

  // ✅ Formulario: 'fecha_Nac' se maneja como string (input type="date")
  form = this.fb.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    apellido: ['', [Validators.required, Validators.minLength(3)]],
    fecha_Nac: [null as string | null, [Validators.required]],
    categoriaId: [null as number | null, [Validators.required]]
  });

  @ViewChild('modal') modalRef!: ElementRef<HTMLDivElement>;
  private bsModal: any;

  ngOnInit() {
    this.listar();
    this.carreraService.getAll().subscribe(x => this.carreras = x);
  }

  listar() {
    this.service.listar().subscribe(x => this.estudiantes = x);
  }

  abrirNuevo() {
    this.tituloModal = 'Nuevo estudiante';
    this.editId = null;
    this.form.reset({
      nombre: '',
      apellido: '',
      fecha_Nac: null, // string | null → correcto
      categoriaId: null
    });
    this.showModal();
  }

  abrirEditar(p: Estudiante) {
  this.tituloModal = 'Editar estudiante';
  this.editId = p.id!;
  this.form.patchValue({
    nombre: p.nombre ?? '',
    apellido: p.apellido ?? '',
    fecha_Nac: p.fecha_Nac
      ? new Date(p.fecha_Nac).toISOString().substring(0, 10)
      : null,
    categoriaId: p.categoriaId ?? null
  });
  this.showModal();
}

  eliminar(id: number) {
    if (confirm('¿Eliminar Estudiante?')) {
      this.service.eliminar(id).subscribe(() => this.listar());
    }
  }

  guardar() {
  if (this.form.invalid) return;
  const v = this.form.value;
  const dto: Estudiante = {
    id: this.editId ?? undefined,
    nombre: v.nombre!,
    apellido: v.apellido!,
    fecha_Nac: v.fecha_Nac!,  // ✅ enviar string "YYYY-MM-DD"
    categoriaId: v.categoriaId!
  };
  const obs = this.editId
    ? this.service.actualizar(this.editId, dto)
    : this.service.crear(dto);
  obs.subscribe({
    next: _ => {
      this.hideModal();
      this.listar();
    }
  });
}


  private showModal() {
    // @ts-ignore
    this.bsModal = new bootstrap.Modal(this.modalRef.nativeElement);
    this.bsModal.show();
  }

  private hideModal() {
    if (this.bsModal) {
      this.bsModal.hide();
    }
  }
}
